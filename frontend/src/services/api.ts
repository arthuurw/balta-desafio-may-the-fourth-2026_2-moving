import type {
  ListBoxesResponse,
  RegisterBoxRequest,
  RegisterBoxResponse,
  SearchRequest,
  SearchResponse,
} from "@/types";

const BASE_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000";

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 60_000);

  try {
    const res = await fetch(`${BASE_URL}${path}`, {
      ...init,
      signal: controller.signal,
      headers: { "Content-Type": "application/json", ...init?.headers },
    });

    if (!res.ok) {
      const text = await res.text();
      let detail = `Erro ${res.status}`;
      try {
        const json = JSON.parse(text);
        detail = json.detail ?? json.title ?? detail;
      } catch {
        /* keep default */
      }
      throw new Error(detail);
    }

    return res.json() as Promise<T>;
  } catch (err) {
    if (err instanceof DOMException && err.name === "AbortError")
      throw new Error("Tempo esgotado. Tente novamente.");
    throw err;
  } finally {
    clearTimeout(timeout);
  }
}

export const registerBox = (body: RegisterBoxRequest) =>
  request<RegisterBoxResponse>("/api/boxes", {
    method: "POST",
    body: JSON.stringify(body),
  });

export const searchItem = (body: SearchRequest) =>
  request<SearchResponse>("/api/search", {
    method: "POST",
    body: JSON.stringify(body),
  });

export const listBoxes = () => request<ListBoxesResponse>("/api/boxes");
