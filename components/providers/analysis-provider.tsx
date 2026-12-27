"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import type { Comparison } from "@/lib/client/local";
import type { AnalysisResponse } from "@/lib/client/analyze-api";

export interface StoredAnalysis {
  response: AnalysisResponse;
  /** "PDF upload" / "DOCX upload" / "Pasted text" — never the file name or content. */
  sourceLabel: string;
  completedAt: number;
}

interface AnalysisContextValue {
  local: Comparison | null;
  setLocal: (result: Comparison) => void;
  analysis: StoredAnalysis | null;
  setAnalysis: (a: StoredAnalysis) => void;
  reset: () => void;
}

const AnalysisContext = createContext<AnalysisContextValue | null>(null);

/**
 * In-memory only: results survive client-side navigation within the tab, and are
 * gone on refresh. Nothing is written to localStorage/sessionStorage.
 */
export function AnalysisProvider({
  children,
  initialAnalysis = null,
}: {
  children: ReactNode;
  initialAnalysis?: StoredAnalysis | null;
}) {
  const [analysis, setAnalysisState] = useState<StoredAnalysis | null>(
    initialAnalysis,
  );
  const [local, setLocalState] = useState<Comparison | null>(null);
  const setAnalysis = useCallback((a: StoredAnalysis) => {
    setLocalState(null);
    setAnalysisState(a);
  }, []);
  const setLocal = useCallback((result: Comparison) => {
    setAnalysisState(null);
    setLocalState(result);
  }, []);
  const reset = useCallback(() => {
    setAnalysisState(null);
    setLocalState(null);
  }, []);
  const value = useMemo(
    () => ({ local, setLocal, analysis, setAnalysis, reset }),
    [local, setLocal, analysis, setAnalysis, reset],
  );
  return (
    <AnalysisContext.Provider value={value}>
      {children}
    </AnalysisContext.Provider>
  );
}

export function useAnalysis(): AnalysisContextValue {
  const ctx = useContext(AnalysisContext);
  if (!ctx)
    throw new Error("useAnalysis must be used inside <AnalysisProvider>.");
  return ctx;
}
