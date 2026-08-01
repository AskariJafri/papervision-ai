"use client";

import { useCallback, useEffect, useRef, useState } from "react";

/** Thin wrapper over the Web Speech API for narration with graceful fallback. */
export function useNarrator() {
  const [supported, setSupported] = useState(false);
  const onEndRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    // Feature-detect after mount to stay SSR-safe.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setSupported(typeof window !== "undefined" && "speechSynthesis" in window);
    return () => {
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const cancel = useCallback(() => {
    onEndRef.current = null;
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
  }, []);

  const speak = useCallback(
    (text: string, onEnd?: () => void) => {
      if (typeof window === "undefined" || !("speechSynthesis" in window)) {
        // No speech engine: simulate a timed narration so the movie still advances.
        const ms = Math.min(9000, Math.max(2500, text.length * 45));
        const timer = setTimeout(() => onEnd?.(), ms);
        onEndRef.current = () => clearTimeout(timer);
        return;
      }
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(text);
      utter.rate = 1.02;
      utter.pitch = 1;
      onEndRef.current = onEnd ?? null;
      utter.onend = () => onEndRef.current?.();
      window.speechSynthesis.speak(utter);
    },
    []
  );

  return { supported, speak, cancel };
}
