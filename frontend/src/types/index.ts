export interface RegisterBoxRequest {
  boxNumber: number;
  description: string;
}

export interface RegisterBoxResponse {
  boxNumber: number;
  itemsExtracted: string[];
  message: string;
}

export interface SearchRequest {
  query: string;
}

export interface SearchMatch {
  boxNumber: number;
  matchedItem: string;
  confidence: "alta" | "média" | "baixa";
  context: string;
}

export interface SearchResponse {
  found: boolean;
  matches: SearchMatch[];
}

export interface BoxSummary {
  boxNumber: number;
  itemCount: number;
  preview: string;
}

export interface ListBoxesResponse {
  boxes: BoxSummary[];
}
