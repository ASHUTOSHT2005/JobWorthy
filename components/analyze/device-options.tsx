"use client";

import { useEffect, useRef, useState } from "react";
import { type nanoAvailability, prepareNano } from "@/lib/client/gemini-nano";
import { Button } from "@/components/ui/button";

export function DeviceOptions({
  initial,
  ai,
  choose,
}: {
  initial: Awaited<ReturnType<typeof nanoAvailability>> | "checking";
  ai: boolean;
  choose: (value: boolean) => void;
}) {
  const [failed, setFailed] = useState(false);
  const state = failed ? "error" : initial;
  const [progress, setProgress] = useState<number | null>(null);
  const controller = useRef<AbortController | null>(null);
  useEffect(() => () => controller.current?.abort(), []);
  async function setup() {
    const c = new AbortController();
    controller.current = c;
    setProgress(0);
    try {
      await prepareNano(c.signal, setProgress);
      if (!c.signal.aborted) {
        setFailed(false);
        choose(true);
      }
    } catch {
      if (!c.signal.aborted) setFailed(true);
    } finally {
      if (!c.signal.aborted) setProgress(null);
    }
  }
  return (
    <fieldset className="mb-6 rounded-3xl border border-border bg-surface p-5">
      <legend className="sr-only">Analysis method</legend>
      <div className="flex flex-wrap items-center gap-3">
        <Button
          disabled={state !== "available"}
          aria-pressed={ai && state === "available"}
          variant={ai && state === "available" ? "primary" : "secondary"}
          onClick={() => choose(true)}
        >
          Gemini Nano
        </Button>
        <Button
          aria-pressed={!ai || state !== "available"}
          variant={!ai || state !== "available" ? "primary" : "secondary"}
          onClick={() => choose(false)}
        >
          Keyword comparison
        </Button>
      </div>
      <div className="mt-3 text-sm text-fg-muted" role="status">
        {state === "checking" && "Checking this browser for on-device AI…"}
        {state === "unavailable" &&
          "Gemini Nano needs a compatible desktop version of Google Chrome and device. You can still compare keywords here."}
        {state === "available" &&
          (ai
            ? "Gemini Nano scores your resume and suggests bullet rewrites on this device. Use English text."
            : "Compare shared and missing terms without AI scoring.")}
        {progress !== null ? (
          <div>
            Preparing Gemini Nano · {progress}%{" "}
            <Button
              size="sm"
              variant="ghost"
              onClick={() => {
                controller.current?.abort();
                setProgress(null);
              }}
            >
              Cancel
            </Button>
          </div>
        ) : (
          (state === "downloadable" ||
            state === "downloading" ||
            state === "error") && (
            <div>
              {state === "error" ? "Setup did not finish. " : ""}Chrome may
              download several GB to enable on-device AI. You can keep using
              keywords without a download.
              <Button
                variant="secondary"
                size="sm"
                className="ml-2"
                onClick={setup}
              >
                Enable Gemini Nano
              </Button>
            </div>
          )
        )}
      </div>
    </fieldset>
  );
}
