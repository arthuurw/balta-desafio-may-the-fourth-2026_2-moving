<img width="1280" height="630" alt="banner" src="https://github.com/user-attachments/assets/eb2f345f-7b28-41d0-b374-6336dc8f8f75" />

## May The Fourth 2026 - Desafio 2

Oi, eu sou o Arthur e este é o espaço onde compartilho minha jornada de aprendizado durante o desafio **May The Fourth 2026**, realizado pelo [balta.io](https://balta.io).

### Sobre este desafio

**Moving Box Finder** — rastreador de caixas de mudança com IA. Você descreve em linguagem natural o conteúdo de cada caixa numerada; depois, basta digitar `/carregador do notebook` para o agente localizar semanticamente em qual caixa ele está — mesmo que a palavra usada na busca seja diferente da usada no registro.

```
[Registro]
Caixa 3: cabos HDMI, carregador do notebook, mouse sem fio preto

[Consulta]
/fonte do laptop  →  Encontrado na Caixa 3 (confiança: alta)
```

### Nível implementado: Fullstack + IA

| Camada | Tecnologia |
|---|---|
| Backend | .NET 10 Minimal API + Vertical Slice |
| Frontend | Next.js 16 + TypeScript + Tailwind CSS v4 |
| Agente | Microsoft Agent Framework (MAF) v1.4.0 |
| LLM | Groq — `llama-3.3-70b-versatile` |
| Banco | SQLite via EF Core (sem migrations) |
| Testes | xUnit + NSubstitute + Vitest |

---

## Como executar

### Pré-requisitos

- [.NET 10 SDK](https://dotnet.microsoft.com/download)
- [Node.js 20+](https://nodejs.org)
- Chave de API do [Groq](https://console.groq.com/keys) (gratuita)

### Backend

1. Crie `backend/MovingBoxFinder.Api/appsettings.Development.json`:

```json
{
  "Llm": {
    "ApiKey": "gsk_SUA_CHAVE_AQUI",
    "BaseUrl": "https://api.groq.com/openai/v1",
    "Model": "llama-3.3-70b-versatile"
  },
  "ConnectionStrings": {
    "Default": "Data Source=moving.db"
  }
}
```

2. Execute:

```bash
cd backend
dotnet run --project MovingBoxFinder.Api
# API disponível em http://localhost:5000
# Swagger em http://localhost:5000/swagger
```

### Frontend

1. Crie `frontend/.env.local`:

```
NEXT_PUBLIC_API_URL=http://localhost:5000
```

2. Execute:

```bash
cd frontend
npm install
npm run dev
# App disponível em http://localhost:3000
```

### Testes

```bash
# Backend
cd backend && dotnet test

# Frontend
cd frontend && npm test
```

---

## Endpoints da API

| Método | Rota | Descrição |
|---|---|---|
| `POST` | `/api/boxes` | Registrar ou atualizar caixa |
| `GET` | `/api/boxes` | Listar todas as caixas |
| `POST` | `/api/search` | Buscar item semanticamente |

---

## O que aprendi

- Microsoft Agent Framework (MAF) — `ChatClientBuilder` pipeline com `UseLogging`, `AsIChatClient`, `AsAIAgent`
- Busca semântica via injeção de contexto no prompt do LLM (sem banco vetorial)
- Segurança em prompts de agente: anti-injection, confidencialidade de system prompt, resistência a jailbreak
- Vertical Slice Architecture em .NET 10 Minimal API
- Testes de integração com `WebApplicationFactory` + SQLite temporário + NSubstitute
- Vitest em Next.js 16 com ESM (`"type": "module"`)
- Tailwind CSS v4 via `@tailwindcss/postcss`

---

## Sobre o May The Fourth 2026

O desafio **May The Fourth 2026** consiste em implementar agentes e inteligência artificial em cenários reais, resolvendo problemas do dia-a-dia com Microsoft Agent Framework, C# e .NET.

### Imersão - Microsoft Agents Framework
https://www.youtube.com/watch?v=XkgjeBurtFw

### Curso - Microsoft Agents Framework
https://balta.io/cursos/fundamentos-do-microsoft-agent-framework

## Badge
<img src="https://baltaio.blob.core.windows.net/static/images/v4/challenges/may-the-fourth-2026/rewards/moving/image.png" width="200" />
