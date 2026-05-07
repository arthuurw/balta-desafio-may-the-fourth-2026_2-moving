---
name: Moving Box Finder
colors:
  bg-base:    '#07090f'
  bg-surface: '#0d1117'
  bg-raised:  '#111827'
  bg-overlay: '#161d2e'
  border-dim:     '#1a2235'
  border-default: '#243044'
  text-primary:   '#e2e8f0'
  text-secondary: '#94a3b8'
  text-muted:     '#4b5563'
  blue:   '#3b82f6'
  green:  '#22c55e'
  amber:  '#f59e0b'
  purple: '#7c3aed'
  red:    '#ef4444'
  confidence-alta-border:  'rgba(34,197,94,0.3)'
  confidence-alta-bg:      'rgba(34,197,94,0.04)'
  confidence-alta-badge:   'rgba(34,197,94,0.12)'
  confidence-média-border: 'rgba(245,158,11,0.3)'
  confidence-média-bg:     'rgba(245,158,11,0.04)'
  confidence-média-badge:  'rgba(245,158,11,0.12)'
  confidence-baixa-border: 'rgba(99,102,241,0.3)'
  confidence-baixa-bg:     'rgba(99,102,241,0.04)'
  confidence-baixa-badge:  'rgba(99,102,241,0.12)'
typography:
  heading:
    fontFamily: Inter
    fontWeight: '700'
    letterSpacing: '-0.01em'
    lineHeight: '1.2'
  body:
    fontFamily: Inter
    fontWeight: '400'
    lineHeight: '1.5'
  mono:
    fontFamily: JetBrains Mono
    fontWeight: '500..700'
    usage: 'números de caixa, prefixo /, campos numéricos'
spacing:
  base: 8px
  xs:  4px
  sm:  8px
  md:  16px
  lg:  24px
  xl:  28px
  2xl: 32px
radii:
  sm:   10px
  md:   12px
  lg:   16px
  pill: 9999px
---

## Brand & Style

Moving Box Finder adota estética **utilitária dark-glass**: fundos profundos quase pretos com tint azul, surfaces levemente elevadas por camadas de `bg-raised` / `bg-overlay`, e acentos de cor exclusivamente em elementos interativos e indicadores de estado. Sem ornamento. Hierarquia por densidade de cor, não por sombra.

Personalidade: técnica e confiável — como um painel de inventário profissional, não um app de consumo.

---

## Background System

Gradiente radial duplo sobre `bg-base: #07090f`:

- **Topo:** `radial-gradient(ellipse 90% 55% at 50% -10%, rgba(59,130,246,0.09), transparent 65%)` — glow azul difuso acima do conteúdo
- **Rodapé direito:** `radial-gradient(ellipse 45% 35% at 85% 85%, rgba(34,197,94,0.04), transparent 55%)` — toque verde sutil no canto

Esses gradientes são estáticos e não animados. Dão profundidade sem custo visual.

---

## Surface Layers

Quatro camadas de superfície em ordem crescente de elevação:

| Token | Hex | Uso |
|---|---|---|
| `--bg-base` | `#07090f` | fundo global (`body`) |
| `--bg-surface` | `#0d1117` | reservado / não usado atualmente |
| `--bg-raised` | `#111827` | sidebar, painel principal, tab group |
| `--bg-overlay` | `#161d2e` | cards de box, inputs, tab inativa |

Bordas em `--border-dim: #1a2235` (separação entre superfícies do mesmo nível) e `--border-default: #243044` (inputs, cards interativos).

---

## Colors

**Blue `#3b82f6`** — cor primária. Botão de registro, links, número da caixa na sidebar, barra de pesquisa (`/`), glow do header. Gradiente: `#1d4ed8 → #3b82f6`.

**Purple/Indigo `#7c3aed`** — ação de busca. Diferencia visualmente "registrar" (azul) de "buscar" (roxo). Gradiente: `#4f46e5 → #7c3aed`.

**Green `#22c55e`** — sucesso. Itens extraídos após registro, match de confiança alta.

**Amber `#f59e0b`** — atenção. Match de confiança média.

**Indigo `#6366f1`** — informativo. Match de confiança baixa.

**Red `#ef4444`** — erro. Erros de API, falhas de comunicação.

Cor nunca é apenas decorativa — cada cor carrega significado semântico único.

---

## Typography

**Inter** para todo texto de interface — carregada via Google Fonts com `opsz` variable axis. `font-smoothing: antialiased` global.

**JetBrains Mono** para dados técnicos:
- Números de caixa na sidebar (`#3`, `#7`)
- Número da caixa nos resultados de busca (`#3` em 22px bold)
- Prefixo `/` no campo de busca
- Input numérico de número de caixa no formulário

Cabeçalhos com `letter-spacing: -0.01em` — tight, moderno.
Labels de campo em `11px / uppercase / letter-spacing: 0.09em` — muda de register para muted.

---

## Header

Sticky com `backdrop-filter: blur(12px)` e `background: rgba(7,9,15,0.8)` — efeito vidro ao rolar. Borda inferior `--border-dim`.

Logo mark: quadrado 34×34px, `border-radius: 9px`, gradiente azul `#1d4ed8 → #3b82f6`, `box-shadow: 0 0 12px rgba(59,130,246,0.35)`.

---

## Layout

Duas colunas em desktop:
- **Sidebar** `230px` fixo — sticky (`top: 88px`), scroll interno, lista de caixas
- **Main** `flex: 1` — tab group + painel principal

Padding de container: `28px 32px`. Max-width: `1140px` centrado.

---

## Components

### Tab Group

Pill container com `background: --bg-raised`, `border: --border-dim`, `border-radius: 12px`, `padding: 4px`.

Tab ativa: `background: --bg-overlay`, `border: 1px solid --border-default`, `font-weight: 600`, `box-shadow: 0 1px 4px rgba(0,0,0,0.3)`.

Tab inativa: `background: transparent`, `color: --text-muted`.

### Inputs

`background: --bg-overlay`, `border: --border-default`, `border-radius: 10px`, `padding: 10px 14px`.

Focus: `box-shadow: 0 0 0 2px rgba(59,130,246,0.4)`, `border-color: --blue`.

Campo de busca: altura `48px`, borda-esquerda separada com `/` em monospace 20px bold azul.

### Botões

**Primário (registrar):** gradiente `#1d4ed8 → #3b82f6`, `box-shadow: 0 0 16px rgba(59,130,246,0.25)`, `border-radius: 10px`.

**Primário (buscar):** gradiente `#4f46e5 → #7c3aed`, `box-shadow: 0 0 16px rgba(124,58,237,0.25)`, `border-radius: 12px`.

**Disabled:** `background: --bg-overlay`, `color: --text-muted`, sem glow, `opacity: 0.5`.

`button:active`: `transform: scale(0.98)` global.

### Sidebar — Cards de Caixa

`border-left: 3px solid #1d4ed8` — acento azul escuro. Hover: `border-left-color: #3b82f6`.

Número em JetBrains Mono 13px bold `#60a5fa`. Badge de contagem pequeno em `--bg-raised`.

### Resultado de Busca — Cards por Confiança

Cada card recebe `border`, `background` e `badge` de cor derivados do nível de confiança:

| Confiança | Border | Background | Badge dot |
|---|---|---|---|
| `alta` | `rgba(34,197,94,0.3)` | `rgba(34,197,94,0.04)` | `#22c55e` |
| `média` | `rgba(245,158,11,0.3)` | `rgba(245,158,11,0.04)` | `#f59e0b` |
| `baixa` | `rgba(99,102,241,0.3)` | `rgba(99,102,241,0.04)` | `#6366f1` |

Badge: dot circular 6×6px + label uppercase `11px / letter-spacing: 0.07em`.

Contexto separado por `border-top` da mesma cor do card, texto `12px italic --text-muted`.

### Estados de Feedback

**Sucesso (registro):** `background: rgba(34,197,94,0.06)`, `border: rgba(34,197,94,0.2)`. Itens em pills verdes.

**Erro:** `background: rgba(239,68,68,0.07)`, `border: rgba(239,68,68,0.25)`, `color: #fca5a5`.

**Not found:** panel centralizado com ícone opaco 30%, título + subtítulo.

**Empty state (sidebar):** ícone opaco 30%, texto explicativo 12px.

---

## Scrollbar

`width: 5px`, thumb `--border-default`, `border-radius: 99px`, track transparente. Discreta, não remove contexto visual.
