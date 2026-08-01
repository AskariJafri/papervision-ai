"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowRight,
  Sigma,
  Boxes,
  MessageSquareText,
  Network,
  Clapperboard,
  FileText,
  Sparkles,
} from "lucide-react";
import { Logo } from "@/components/brand/logo";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

const features = [
  {
    icon: Sigma,
    title: "Equation intelligence",
    body: "Every formula gets plain-English meaning, intuition, a variable breakdown, and real-world use cases.",
  },
  {
    icon: Network,
    title: "Concept graph",
    body: "An interactive, clickable map of how the paper's ideas connect — from attention to embeddings.",
  },
  {
    icon: Boxes,
    title: "2D + 3D simulations",
    body: "Gradient descent, loss landscapes, attention and embeddings rendered as explorable scenes.",
  },
  {
    icon: MessageSquareText,
    title: "AI tutor",
    body: "Ask anything, grounded in the paper. Switch from Beginner to Research depth on the fly.",
  },
  {
    icon: Clapperboard,
    title: "Paper Movie Mode",
    body: "Auto-generate a narrated, animated walkthrough that turns the paper into a 5–10 min explainer.",
  },
  {
    icon: FileText,
    title: "Structured reading",
    body: "Hierarchy-preserving extraction of sections, equations, figures and references — fully in-browser.",
  },
];

const steps = [
  { n: "01", t: "Upload a PDF", d: "Drag in any technical paper. Parsing runs locally in your browser." },
  { n: "02", t: "We extract structure", d: "Sections, equations, figures and references are detected and organized." },
  { n: "03", t: "AI explains everything", d: "Step-by-step intuition, visualizations and a tutor you can talk to." },
  { n: "04", t: "Explore interactively", d: "Click concepts, rotate 3D scenes, and watch the Paper Movie." },
];

const fadeUp = {
  hidden: { opacity: 0, y: 16 },
  show: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { delay: i * 0.06, duration: 0.5, ease: [0.22, 1, 0.36, 1] as const },
  }),
};

export default function LandingPage() {
  return (
    <main className="relative">
      {/* Nav */}
      <header className="sticky top-0 z-40 border-b border-border/60 pv-glass">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-5">
          <Logo />
          <nav className="hidden items-center gap-6 text-sm text-muted-foreground sm:flex">
            <a href="#features" className="transition-colors hover:text-foreground">Features</a>
            <a href="#how" className="transition-colors hover:text-foreground">How it works</a>
          </nav>
          <Button asChild size="sm">
            <Link href="/workspace">
              Open workspace <ArrowRight className="size-4" />
            </Link>
          </Button>
        </div>
      </header>

      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="pv-grid absolute inset-0 -z-10 h-[480px]" aria-hidden />
        <div className="mx-auto max-w-6xl px-5 pb-20 pt-24 text-center">
          <motion.div initial="hidden" animate="show" custom={0} variants={fadeUp}>
            <Badge variant="muted" className="mx-auto">
              <Sparkles className="size-3.5 text-primary" />
              Static papers → living, visual intelligence
            </Badge>
          </motion.div>

          <motion.h1
            initial="hidden"
            animate="show"
            custom={1}
            variants={fadeUp}
            className="mx-auto mt-6 max-w-3xl text-balance text-4xl font-semibold tracking-tight sm:text-6xl"
          >
            <span className="pv-text-gradient">Turn dense PDFs into</span>
            <br className="hidden sm:block" /> interactive learning experiences
          </motion.h1>

          <motion.p
            initial="hidden"
            animate="show"
            custom={2}
            variants={fadeUp}
            className="mx-auto mt-6 max-w-2xl text-pretty text-lg text-muted-foreground"
          >
            PaperVision AI reads AI, math, physics and finance papers, then explains every equation,
            draws the visualizations, simulates the ideas in 3D, and tutors you through it.
          </motion.p>

          <motion.div
            initial="hidden"
            animate="show"
            custom={3}
            variants={fadeUp}
            className="mt-9 flex items-center justify-center gap-3"
          >
            <Button asChild size="lg">
              <Link href="/workspace">
                Upload a paper <ArrowRight className="size-4" />
              </Link>
            </Button>
            <Button asChild size="lg" variant="outline">
              <a href="#features">See what it does</a>
            </Button>
          </motion.div>

          <motion.p
            initial="hidden"
            animate="show"
            custom={4}
            variants={fadeUp}
            className="mt-4 text-xs text-muted-foreground"
          >
            Runs in your browser · No account needed · Add a GLM key for live AI, or use the built-in explainer
          </motion.p>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="mx-auto max-w-6xl px-5 py-16">
        <div className="mb-10 max-w-2xl">
          <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">
            One upload. A whole interactive system.
          </h2>
          <p className="mt-3 text-muted-foreground">
            Six engines work together to transform a paper from text you skim into knowledge you can explore.
          </p>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((f, i) => (
            <motion.div
              key={f.title}
              initial="hidden"
              whileInView="show"
              viewport={{ once: true, margin: "-60px" }}
              custom={i}
              variants={fadeUp}
              className="group rounded-lg border border-border bg-card/60 p-5 transition-colors hover:border-primary/40"
            >
              <div className="mb-4 grid size-10 place-items-center rounded-lg bg-primary/10 text-primary">
                <f.icon className="size-5" />
              </div>
              <h3 className="font-medium">{f.title}</h3>
              <p className="mt-1.5 text-sm text-muted-foreground">{f.body}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section id="how" className="mx-auto max-w-6xl px-5 py-16">
        <div className="mb-10">
          <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">How it works</h2>
        </div>
        <div className="grid gap-4 md:grid-cols-4">
          {steps.map((s, i) => (
            <motion.div
              key={s.n}
              initial="hidden"
              whileInView="show"
              viewport={{ once: true, margin: "-60px" }}
              custom={i}
              variants={fadeUp}
              className="rounded-lg border border-border bg-card/40 p-5"
            >
              <div className="font-mono text-sm text-primary">{s.n}</div>
              <h3 className="mt-2 font-medium">{s.t}</h3>
              <p className="mt-1.5 text-sm text-muted-foreground">{s.d}</p>
            </motion.div>
          ))}
        </div>

        <div className="mt-12 overflow-hidden rounded-xl border border-border bg-gradient-to-br from-primary/10 via-transparent to-accent/10 p-8 text-center sm:p-12">
          <h3 className="text-2xl font-semibold tracking-tight">Ready to see a paper come alive?</h3>
          <p className="mx-auto mt-2 max-w-md text-muted-foreground">
            Open the workspace and drop in your first PDF. It takes seconds.
          </p>
          <Button asChild size="lg" className="mt-6">
            <Link href="/workspace">
              Open workspace <ArrowRight className="size-4" />
            </Link>
          </Button>
        </div>
      </section>

      <footer className="border-t border-border/60">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-3 px-5 py-8 text-sm text-muted-foreground sm:flex-row">
          <Logo />
          <p>Built for researchers, students, and the relentlessly curious.</p>
        </div>
      </footer>
    </main>
  );
}
