"use client";

import { listBoxes } from "@/services/api";
import type { BoxSummary } from "@/types";
import { useCallback, useEffect, useState } from "react";

interface Props {
  refreshTrigger: number;
}

export default function BoxList({ refreshTrigger }: Props) {
  const [boxes, setBoxes] = useState<BoxSummary[]>([]);
  const [loading, setLoading] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await listBoxes();
      setBoxes(res.boxes);
    } catch {
      /* sidebar é opcional — falha silenciosa */
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load, refreshTrigger]);

  return (
    <aside style={{
      width: 230,
      flexShrink: 0,
      background: "var(--bg-raised)",
      border: "1px solid var(--border-dim)",
      borderRadius: 16,
      padding: "16px 12px",
      display: "flex",
      flexDirection: "column",
      gap: 8,
      maxHeight: "calc(100dvh - 116px)",
      overflowY: "auto",
      position: "sticky",
      top: 88,
    }}>
      {/* Header */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "2px 4px 6px", borderBottom: "1px solid var(--border-dim)", marginBottom: 2 }}>
        <span style={{ fontSize: 11, fontWeight: 700, color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.1em" }}>
          Caixas
        </span>
        <span style={{
          fontSize: 11, fontWeight: 700,
          background: "var(--bg-overlay)",
          border: "1px solid var(--border-default)",
          color: "var(--text-secondary)",
          padding: "1px 8px",
          borderRadius: 99,
        }}>
          {loading ? "…" : boxes.length}
        </span>
      </div>

      {/* Empty */}
      {!loading && boxes.length === 0 && (
        <div style={{ padding: "20px 8px", textAlign: "center" }}>
          <div style={{ fontSize: 24, marginBottom: 8, opacity: 0.3 }}>🗂</div>
          <p style={{ margin: 0, fontSize: 12, color: "var(--text-muted)", lineHeight: 1.5 }}>
            Nenhuma caixa registrada ainda.
          </p>
        </div>
      )}

      {/* List */}
      {boxes.map((b) => (
        <div
          key={b.boxNumber}
          style={{
            padding: "10px 12px",
            background: "var(--bg-overlay)",
            border: "1px solid var(--border-dim)",
            borderLeft: "3px solid #1d4ed8",
            borderRadius: 10,
            transition: "border-color 0.15s",
          }}
          onMouseEnter={(e) => { (e.currentTarget as HTMLDivElement).style.borderLeftColor = "#3b82f6"; }}
          onMouseLeave={(e) => { (e.currentTarget as HTMLDivElement).style.borderLeftColor = "#1d4ed8"; }}
        >
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 4 }}>
            <span style={{
              fontFamily: "'JetBrains Mono', monospace",
              fontWeight: 700,
              fontSize: 13,
              color: "#60a5fa",
              letterSpacing: "-0.02em",
            }}>
              #{b.boxNumber}
            </span>
            <span style={{
              fontSize: 10, fontWeight: 600,
              color: "var(--text-muted)",
              background: "var(--bg-raised)",
              padding: "1px 6px",
              borderRadius: 99,
            }}>
              {b.itemCount} {b.itemCount === 1 ? "item" : "itens"}
            </span>
          </div>
          <p style={{
            margin: 0,
            fontSize: 11,
            color: "var(--text-muted)",
            overflow: "hidden",
            textOverflow: "ellipsis",
            whiteSpace: "nowrap",
          }}>
            {b.preview}
          </p>
        </div>
      ))}
    </aside>
  );
}
