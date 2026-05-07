"use client";

import BoxList from "@/components/BoxList";
import RegisterBox from "@/components/RegisterBox";
import SearchItem from "@/components/SearchItem";
import { useState } from "react";

type Tab = "registrar" | "buscar";

const tabs: { id: Tab; label: string }[] = [
  { id: "registrar", label: "Registrar caixa" },
  { id: "buscar",    label: "Buscar item" },
];

export default function Home() {
  const [tab, setTab] = useState<Tab>("registrar");
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  return (
    <div style={{ minHeight: "100dvh", display: "flex", flexDirection: "column" }}>
      {/* Header */}
      <header style={{
        borderBottom: "1px solid var(--border-dim)",
        background: "rgba(7,9,15,0.8)",
        backdropFilter: "blur(12px)",
        position: "sticky",
        top: 0,
        zIndex: 10,
      }}>
        <div style={{ maxWidth: 1140, margin: "0 auto", padding: "0 32px", height: 60, display: "flex", alignItems: "center", gap: 12 }}>
          <div style={{
            width: 34, height: 34,
            borderRadius: 9,
            background: "linear-gradient(135deg, #1d4ed8 0%, #3b82f6 100%)",
            display: "flex", alignItems: "center", justifyContent: "center",
            fontSize: 18, flexShrink: 0,
            boxShadow: "0 0 12px rgba(59,130,246,0.35)",
          }}>
            📦
          </div>
          <div>
            <span style={{ fontWeight: 700, fontSize: 16, letterSpacing: "-0.01em" }}>
              Moving Box Finder
            </span>
            <span style={{ color: "var(--text-muted)", fontSize: 13, marginLeft: 10 }}>
              Localize qualquer item nas suas caixas
            </span>
          </div>
        </div>
      </header>

      {/* Layout */}
      <div style={{ flex: 1, maxWidth: 1140, width: "100%", margin: "0 auto", padding: "28px 32px", display: "flex", gap: 24, alignItems: "flex-start" }}>
        <BoxList refreshTrigger={refreshTrigger} />

        <main style={{ flex: 1, display: "flex", flexDirection: "column", gap: 6 }}>
          {/* Tab group */}
          <div style={{
            display: "inline-flex",
            background: "var(--bg-raised)",
            border: "1px solid var(--border-dim)",
            borderRadius: 12,
            padding: 4,
            alignSelf: "flex-start",
            gap: 2,
            marginBottom: 16,
          }}>
            {tabs.map((t) => {
              const active = tab === t.id;
              return (
                <button
                  key={t.id}
                  onClick={() => setTab(t.id)}
                  style={{
                    padding: "8px 18px",
                    background: active ? "var(--bg-overlay)" : "transparent",
                    color: active ? "var(--text-primary)" : "var(--text-muted)",
                    border: active ? "1px solid var(--border-default)" : "1px solid transparent",
                    borderRadius: 9,
                    fontSize: 13,
                    fontWeight: active ? 600 : 400,
                    boxShadow: active ? "0 1px 4px rgba(0,0,0,0.3)" : "none",
                  }}
                >
                  {t.label}
                </button>
              );
            })}
          </div>

          {/* Panel */}
          <div style={{
            background: "var(--bg-raised)",
            border: "1px solid var(--border-dim)",
            borderRadius: 16,
            padding: "28px 28px 24px",
            boxShadow: "0 4px 24px rgba(0,0,0,0.25)",
          }}>
            <div style={{ marginBottom: 24 }}>
              <h2 style={{ margin: "0 0 4px 0", fontSize: 18, fontWeight: 700, letterSpacing: "-0.01em" }}>
                {tab === "registrar" ? "Registrar caixa" : "Buscar item"}
              </h2>
              <p style={{ margin: 0, fontSize: 13, color: "var(--text-muted)" }}>
                {tab === "registrar"
                  ? "Descreva o conteúdo da caixa em linguagem natural. O agente extrai os itens automaticamente."
                  : "Digite o que procura — mesmo com palavras diferentes das usadas no registro."}
              </p>
            </div>
            {tab === "registrar" && <RegisterBox onRegistered={() => setRefreshTrigger((n) => n + 1)} />}
            {tab === "buscar"    && <SearchItem />}
          </div>

          {/* Hint */}
          <div style={{
            marginTop: 12,
            padding: "10px 16px",
            background: "rgba(59,130,246,0.05)",
            border: "1px solid rgba(59,130,246,0.12)",
            borderRadius: 10,
            fontSize: 12,
            color: "var(--text-muted)",
            lineHeight: 1.6,
          }}>
            <span style={{ color: "var(--text-secondary)", fontWeight: 500 }}>Dica: </span>
            O agente entende sinônimos e variações — "fonte do laptop" localiza "carregador de notebook".
          </div>
        </main>
      </div>
    </div>
  );
}
