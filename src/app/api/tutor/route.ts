import { getProvider, type ChatMessage } from "@/lib/ai";
import {
  buildTutorMessages,
  localTutorAnswer,
  type TutorContext,
  type TutorLevel,
} from "@/lib/agents/tutor-agent";

export const runtime = "nodejs";

interface TutorRequest {
  history: ChatMessage[];
  context: TutorContext;
  level: TutorLevel;
}

export async function POST(req: Request) {
  let payload: TutorRequest;
  try {
    payload = (await req.json()) as TutorRequest;
  } catch {
    return new Response("Invalid request", { status: 400 });
  }

  const { history = [], context, level = "intermediate" } = payload;
  if (!context?.title) return new Response("Missing context", { status: 400 });

  const provider = getProvider();
  const encoder = new TextEncoder();

  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      try {
        if (provider) {
          const messages = buildTutorMessages(history, context, level);
          for await (const chunk of provider.stream(messages, { temperature: 0.5, maxTokens: 1200 })) {
            controller.enqueue(encoder.encode(chunk));
          }
        } else {
          const question = [...history].reverse().find((m) => m.role === "user")?.content ?? "";
          const answer = localTutorAnswer(question, context);
          // Stream the deterministic answer word-by-word for a live feel.
          for (const token of answer.match(/\S+\s*/g) ?? [answer]) {
            controller.enqueue(encoder.encode(token));
            await new Promise((r) => setTimeout(r, 12));
          }
        }
      } catch (e) {
        console.error("[tutor] stream error", e);
        controller.enqueue(encoder.encode("\n\n_The tutor hit an error. Please try again._"));
      } finally {
        controller.close();
      }
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "no-store",
    },
  });
}
