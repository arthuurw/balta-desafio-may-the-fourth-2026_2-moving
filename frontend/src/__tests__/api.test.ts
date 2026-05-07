import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { listBoxes, registerBox, searchItem } from "@/services/api";

// Helpers para montar respostas de fetch mockadas
function mockOkJson(data: unknown) {
  return Promise.resolve({
    ok: true,
    json: () => Promise.resolve(data),
    text: () => Promise.resolve(JSON.stringify(data)),
  });
}

function mockErrorResponse(status: number, body: unknown) {
  const text = typeof body === "string" ? body : JSON.stringify(body);
  return Promise.resolve({
    ok: false,
    status,
    json: () => Promise.resolve(body),
    text: () => Promise.resolve(text),
  });
}

describe("api.ts", () => {
  let mockFetch: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    mockFetch = vi.fn();
    vi.stubGlobal("fetch", mockFetch);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  // ─── registerBox ────────────────────────────────────────────────────────────

  describe("registerBox", () => {
    it("retorna RegisterBoxResponse no happy path", async () => {
      const data = {
        boxNumber: 3,
        itemsExtracted: ["cabo HDMI", "carregador de notebook"],
        message: "Caixa 3 registrada com 2 itens.",
      };
      mockFetch.mockResolvedValueOnce(mockOkJson(data));

      const result = await registerBox({ boxNumber: 3, description: "cabo HDMI, carregador de notebook" });

      expect(result).toEqual(data);
    });

    it("envia POST para /api/boxes com body e Content-Type corretos", async () => {
      mockFetch.mockResolvedValueOnce(mockOkJson({}));

      await registerBox({ boxNumber: 5, description: "livros" }).catch(() => {});

      const [url, init] = mockFetch.mock.calls[0] as [string, RequestInit & { body: string; headers: Record<string, string> }];
      expect(url).toContain("/api/boxes");
      expect(init.method).toBe("POST");
      expect(JSON.parse(init.body)).toEqual({ boxNumber: 5, description: "livros" });
      expect(init.headers["Content-Type"]).toBe("application/json");
    });
  });

  // ─── searchItem ─────────────────────────────────────────────────────────────

  describe("searchItem", () => {
    it("retorna found=true com matches", async () => {
      const data = {
        found: true,
        matches: [
          { boxNumber: 3, matchedItem: "carregador de notebook", confidence: "alta", context: "Caixa 3 contém: carregador de notebook" },
        ],
      };
      mockFetch.mockResolvedValueOnce(mockOkJson(data));

      const result = await searchItem({ query: "fonte do notebook" });

      expect(result.found).toBe(true);
      expect(result.matches).toHaveLength(1);
      expect(result.matches[0].confidence).toBe("alta");
    });

    it("retorna found=false com matches vazio", async () => {
      mockFetch.mockResolvedValueOnce(mockOkJson({ found: false, matches: [] }));

      const result = await searchItem({ query: "passaporte" });

      expect(result.found).toBe(false);
      expect(result.matches).toHaveLength(0);
    });

    it("envia POST para /api/search com query no body", async () => {
      mockFetch.mockResolvedValueOnce(mockOkJson({ found: false, matches: [] }));

      await searchItem({ query: "carregador" });

      const [url, init] = mockFetch.mock.calls[0] as [string, RequestInit & { body: string }];
      expect(url).toContain("/api/search");
      expect(init.method).toBe("POST");
      expect(JSON.parse(init.body)).toEqual({ query: "carregador" });
    });
  });

  // ─── listBoxes ──────────────────────────────────────────────────────────────

  describe("listBoxes", () => {
    it("retorna lista de caixas", async () => {
      const data = {
        boxes: [
          { boxNumber: 1, itemCount: 3, preview: "livros, caderno..." },
          { boxNumber: 3, itemCount: 2, preview: "cabo HDMI..." },
        ],
      };
      mockFetch.mockResolvedValueOnce(mockOkJson(data));

      const result = await listBoxes();

      expect(result.boxes).toHaveLength(2);
      expect(result.boxes[0].boxNumber).toBe(1);
    });

    it("envia GET para /api/boxes", async () => {
      mockFetch.mockResolvedValueOnce(mockOkJson({ boxes: [] }));

      await listBoxes();

      const [url, init] = mockFetch.mock.calls[0] as [string, RequestInit];
      expect(url).toContain("/api/boxes");
      expect(init?.method).toBeUndefined(); // GET é o default
    });
  });

  // ─── tratamento de erros ────────────────────────────────────────────────────

  describe("tratamento de erros", () => {
    it("lança com ProblemDetails.detail em 400", async () => {
      mockFetch.mockResolvedValueOnce(
        mockErrorResponse(400, { detail: "Número da caixa deve ser maior que zero." })
      );

      await expect(registerBox({ boxNumber: 0, description: "test" }))
        .rejects.toThrow("Número da caixa deve ser maior que zero.");
    });

    it("lança com ProblemDetails.title quando não há detail", async () => {
      mockFetch.mockResolvedValueOnce(
        mockErrorResponse(400, { title: "One or more validation errors occurred." })
      );

      await expect(registerBox({ boxNumber: 1, description: "" }))
        .rejects.toThrow("One or more validation errors occurred.");
    });

    it("lança mensagem genérica quando body do erro não é JSON", async () => {
      mockFetch.mockResolvedValueOnce(
        mockErrorResponse(500, "Internal Server Error")
      );

      await expect(listBoxes()).rejects.toThrow("Erro 500");
    });

    it("lança detail do 502 quando LLM falha", async () => {
      mockFetch.mockResolvedValueOnce(
        mockErrorResponse(502, { detail: "LLM indisponível." })
      );

      await expect(searchItem({ query: "carregador" })).rejects.toThrow("LLM indisponível.");
    });

    it("lança 'Tempo esgotado' em AbortError", async () => {
      mockFetch.mockRejectedValueOnce(new DOMException("Aborted", "AbortError"));

      await expect(registerBox({ boxNumber: 1, description: "test" }))
        .rejects.toThrow("Tempo esgotado");
    });

    it("repropaga TypeError de rede", async () => {
      mockFetch.mockRejectedValueOnce(new TypeError("Failed to fetch"));

      await expect(listBoxes()).rejects.toThrow("Failed to fetch");
    });

    it("repropaga erros desconhecidos", async () => {
      mockFetch.mockRejectedValueOnce(new Error("erro inesperado"));

      await expect(searchItem({ query: "test" })).rejects.toThrow("erro inesperado");
    });
  });
});
