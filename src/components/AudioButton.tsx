"use client";

import { useRef, useState } from "react";

export function AudioButton({ src, label }: { src: string; label: string }) {
  const ref = useRef<HTMLAudioElement | null>(null);
  const [state, setState] = useState<"idle" | "loading" | "error">("idle");

  async function play() {
    setState("loading");
    try {
      ref.current ??= new Audio();
      ref.current.src = src;
      await ref.current.play();
      setState("idle");
    } catch {
      setState("error");
    }
  }

  return (
    <button type="button" className="audio-btn" onClick={play} disabled={state === "loading"}>
      {state === "loading" ? "…" : state === "error" ? "⚠ retry" : `🔊 ${label}`}
    </button>
  );
}
