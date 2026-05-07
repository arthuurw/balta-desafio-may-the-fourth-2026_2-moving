# Moving Box Finder — Frontend

Next.js 16 + TypeScript + Tailwind CSS v4.

## Pré-requisitos

- Node.js 20+
- Backend rodando (ver `../README.md`)

## Configuração

Crie `.env.local` na raiz do `frontend/`:

```
NEXT_PUBLIC_API_URL=http://localhost:5000
```

## Executar

```bash
npm install
npm run dev
# http://localhost:3000
```

## Testes

```bash
npm test           # run once
npm run test:watch # watch mode
```

14 testes unitários em `src/__tests__/api.test.ts` cobrindo todos os branches de `src/services/api.ts`.

## Estrutura

```
src/
├── app/
│   ├── layout.tsx       # root layout
│   ├── page.tsx         # página principal (tabs + sidebar)
│   └── globals.css      # Tailwind base
├── components/
│   ├── RegisterBox.tsx  # formulário de registro de caixa
│   ├── SearchItem.tsx   # busca com prefixo / e badges de confiança
│   └── BoxList.tsx      # sidebar com lista de caixas registradas
├── services/
│   └── api.ts           # fetch wrapper — registerBox, searchItem, listBoxes
└── types/
    └── index.ts         # tipos TypeScript para os contratos da API
```

## Scripts

| Comando | Descrição |
|---|---|
| `npm run dev` | Dev server (http://localhost:3000) |
| `npm run build` | Build de produção |
| `npm run lint` | ESLint |
| `npm test` | Vitest (run once) |
| `npm run test:watch` | Vitest (watch) |
