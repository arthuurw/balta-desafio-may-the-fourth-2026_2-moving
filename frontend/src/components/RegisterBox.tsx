"use client";

import { registerBox } from "@/services/api";
import type { RegisterBoxResponse } from "@/types";
import { useState } from "react";

interface Props {
  onRegistered: () => void;
}

const inputStyle: React.CSSProperties = {
  width: "100%",
  padding: "10px 14px",
  background: "var(--bg-overlay)",
  border: "1px solid var(--border-default)",
  borderRadius: 10,
  color: "var(--text-primary)",
  fontSize: 14,
  lineHeight: 1.5,
  transition: "border-color 0.15s, box-shadow 0.15s",
};

const labelStyle: React.CSSProperties = {
  display: "block",
  fontSize: 11,
  fontWeight: 700,
  color: "var(--text-muted)",
  textTransform: "uppercase",
  letterSpacing: "0.09em",
  marginBottom: 6,
};

export default function RegisterBox({ onRegistered }: Props) {
  const [boxNumber, setBoxNumber]     = useState("");
  const [description, setDescription] = useState("");
  const [loading, setLoading]         = useState(false);
  const [result, setResult]           = useState<RegisterBoxResponse | null>(null);
  const [error, setError]             = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setResult(null);
    setError(null);
    try {
      const res = await registerBox({ boxNumber: Number(boxNumber), description });
      setResult(res);
      setDescription("");
      onRegistered();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erro inesperado.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
      <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 16 }}>
        <div style={{ display: "flex", gap: 14, alignItems: "flex-start" }}>
          {/* Box number */}
          <div style={{ width: 120, flexShrink: 0 }}>
            <label style={labelStyle}>Nº da caixa</label>
            <input
              type="number"
              min={1}
              value={boxNumber}
              onChange={(e) => setBoxNumber(e.target.value)}
              placeholder="3"
              required
              style={{
                ...inputStyle,
                fontFamily: "'JetBrains Mono', monospace",
                fontWeight: 600,
                fontSize: 18,
                textAlign: "center",
              }}
            />
          </div>

          {/* Description + button — same column */}
          <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 10 }}>
            <div>
              <label style={labelStyle}>Conteúdo da caixa</label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="cabos HDMI, carregador do notebook, mouse sem fio preto..."
                required
                rows={3}
                maxLength={2000}
                style={{ ...inputStyle, resize: "vertical", minHeight: 76 }}
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              style={{
                width: "100%",
                padding: "11px 0",
                background: loading ? "var(--bg-overlay)" : "linear-gradient(135deg, #1d4ed8 0%, #3b82f6 100%)",
                color: loading ? "var(--text-muted)" : "#fff",
                border: "1px solid var(--border-default)",
                borderRadius: 10,
                fontSize: 14,
                fontWeight: 600,
                letterSpacing: "-0.01em",
                boxShadow: loading ? "none" : "0 0 16px rgba(59,130,246,0.2)",
              }}
            >
              {loading ? "Registrando…" : "Registrar caixa"}
            </button>
          </div>
        </div>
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

      {/* Success */}
      {result && (
        <div style={{
          padding: "16px 18px",
          background: "rgba(34,197,94,0.06)",
          border: "1px solid rgba(34,197,94,0.2)",
          borderRadius: 12,
        }}>
          <p style={{ margin: "0 0 12px", fontSize: 14, fontWeight: 600, color: "#86efac" }}>
            {result.message}
          </p>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
            {result.itemsExtracted.map((item) => (
              <span
                key={item}
                style={{
                  padding: "3px 12px",
                  background: "rgba(34,197,94,0.1)",
                  border: "1px solid rgba(34,197,94,0.2)",
                  color: "#bbf7d0",
                  borderRadius: 99,
                  fontSize: 12,
                  fontWeight: 500,
                }}
              >
                {item}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
