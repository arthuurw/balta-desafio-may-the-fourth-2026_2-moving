"use client";

import { searchItem } from "@/services/api";
import type { SearchMatch, SearchResponse } from "@/types";
import { useState } from "react";

type Confidence = SearchMatch["confidence"];

const confidenceConfig: Record<Confidence, {
  border: string;
  bg: string;
  badgeBg: string;
  badgeColor: string;
  label: string;
  dot: string;
}> = {
  alta:  { border: "rgba(34,197,94,0.3)",  bg: "rgba(34,197,94,0.04)",  badgeBg: "rgba(34,197,94,0.12)",  badgeColor: "#86efac", label: "Alta",  dot: "#22c55e" },
  média: { border: "rgba(245,158,11,0.3)", bg: "rgba(245,158,11,0.04)", badgeBg: "rgba(245,158,11,0.12)", badgeColor: "#fcd34d", label: "Média", dot: "#f59e0b" },
  baixa: { border: "rgba(99,102,241,0.3)", bg: "rgba(99,102,241,0.04)", badgeBg: "rgba(99,102,241,0.12)", badgeColor: "#a5b4fc", label: "Baixa", dot: "#6366f1" },
};

export default function SearchItem() {
  const [query, setQuery]   = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult]   = useState<SearchResponse | null>(null);
  const [error, setError]     = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!query.trim()) return;
    setLoading(true);
    setResult(null);
    setError(null);
    try {
      const res = await searchItem({ query: query.trim() });
      setResult(res);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erro inesperado.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
      {/* Search bar */}
      <form onSubmit={handleSubmit} style={{ display: "flex", gap: 10 }}>
        <div style={{
          display: "flex",
          alignItems: "center",
          flex: 1,
          background: "var(--bg-overlay)",
          border: "1px solid var(--border-default)",
          borderRadius: 12,
          overflow: "hidden",
          transition: "border-color 0.15s, box-shadow 0.15s",
        }}>
          <span style={{
            padding: "0 14px",
            color: "#60a5fa",
            fontFamily: "'JetBrains Mono', monospace",
            fontWeight: 600,
            fontSize: 20,
            userSelect: "none",
            borderRight: "1px solid var(--border-dim)",
            lineHeight: "48px",
            flexShrink: 0,
          }}>
            /
          </span>
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="carregador do notebook, passaporte..."
            maxLength={500}
            style={{
              flex: 1,
              padding: "12px 14px",
              background: "transparent",
              border: "none",
              color: "var(--text-primary)",
              fontSize: 15,
              outline: "none",
            }}
          />
        </div>
        <button
          type="submit"
          disabled={loading || !query.trim()}
          style={{
            padding: "12px 24px",
            background: loading || !query.trim()
              ? "var(--bg-overlay)"
              : "linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%)",
            color: loading || !query.trim() ? "var(--text-muted)" : "#fff",
            border: "1px solid var(--border-default)",
            borderRadius: 12,
            fontSize: 14,
            fontWeight: 600,
            letterSpacing: "-0.01em",
            whiteSpace: "nowrap",
            boxShadow: loading || !query.trim() ? "none" : "0 0 16px rgba(124,58,237,0.25)",
          }}
        >
          {loading ? "Buscando…" : "Buscar"}
        </button>
      </form>

      {/* Error */}
      {error && (
        <div style={{
          padding: "12px 16px",
          background: "rgba(239,68,68,0.07)",
          border: "1px solid rgba(239,68,68,0.25)",
          borderRadius: 10,
          color: "#fca5a5",
          fontSize: 13,
        }}>
          {error}
        </div>
      )}

      {/* Not found */}
      {result && !result.found && (
        <div style={{
          padding: "32px 20px",
          background: "var(--bg-overlay)",
          border: "1px solid var(--border-dim)",
          borderRadius: 12,
          textAlign: "center",
        }}>
          <div style={{ fontSize: 32, marginBottom: 12, opacity: 0.3 }}>🔍</div>
          <p style={{ margin: "0 0 4px", fontSize: 14, fontWeight: 600, color: "var(--text-secondary)" }}>
            Nenhum resultado para <span style={{ color: "var(--text-primary)" }}>"{query}"</span>
          </p>
          <p style={{ margin: 0, fontSize: 12, color: "var(--text-muted)" }}>
            Verifique se a caixa foi registrada ou tente outras palavras.
          </p>
        </div>
      )}

      {/* Results */}
      {result?.found && (
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          <p style={{ margin: 0, fontSize: 12, color: "var(--text-muted)" }}>
            <span style={{ color: "var(--text-secondary)", fontWeight: 600 }}>{result.matches.length}</span>
            {" "}{result.matches.length === 1 ? "resultado" : "resultados"} para{" "}
            <span style={{ color: "var(--text-secondary)" }}>"{query}"</span>
          </p>

          {result.matches.map((m, i) => {
            const conf = confidenceConfig[m.confidence] ?? confidenceConfig["baixa"];
            return (
              <div
                key={i}
                style={{
                  padding: "16px 18px",
                  background: conf.bg,
                  border: `1px solid ${conf.border}`,
                  borderRadius: 12,
                  display: "flex",
                  flexDirection: "column",
                  gap: 10,
                }}
              >
                {/* Top row */}
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                    <span style={{
                      fontFamily: "'JetBrains Mono', monospace",
                      fontWeight: 700,
                      fontSize: 22,
                      color: "#60a5fa",
                      letterSpacing: "-0.03em",
                    }}>
                      #{m.boxNumber}
                    </span>
                    <span style={{ fontSize: 13, color: "var(--text-secondary)", fontWeight: 500 }}>
                      {m.matchedItem}
                    </span>
                  </div>

                  {/* Badge */}
                  <span style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 5,
                    padding: "3px 10px",
                    background: conf.badgeBg,
                    color: conf.badgeColor,
                    borderRadius: 99,
                    fontSize: 11,
                    fontWeight: 700,
                    textTransform: "uppercase",
                    letterSpacing: "0.07em",
                    flexShrink: 0,
                  }}>
                    <span style={{ width: 6, height: 6, borderRadius: "50%", background: conf.dot, flexShrink: 0 }} />
                    {conf.label}
                  </span>
                </div>

                {/* Context */}
                <p style={{
                  margin: 0,
                  fontSize: 12,
                  color: "var(--text-muted)",
                  fontStyle: "italic",
                  lineHeight: 1.5,
                  paddingTop: 8,
                  borderTop: `1px solid ${conf.border}`,
                }}>
                  {m.context}
                </p>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
