import { Injectable } from "@nestjs/common";

const VECTOR_DIMENSIONS = 384;

export function buildDeterministic384Embedding(text: string): number[] {
  const vec = Array.from({ length: VECTOR_DIMENSIONS }, () => 0);
  const tokens = text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter(Boolean);

  for (const token of tokens) {
    let h1 = 2166136261;
    let h2 = 0x811c9dc5;
    for (let i = 0; i < token.length; i += 1) {
      const ch = token.charCodeAt(i);
      h1 ^= ch;
      h1 = Math.imul(h1, 16777619);
      h2 ^= ch + i;
      h2 = Math.imul(h2, 2246822519);
    }
    const idx1 = Math.abs(h1) % VECTOR_DIMENSIONS;
    const idx2 = Math.abs(h2) % VECTOR_DIMENSIONS;
    vec[idx1] += 1;
    vec[idx2] += 0.5;
  }

  let norm = 0;
  for (const val of vec) {
    norm += val * val;
  }
  const mag = Math.sqrt(norm) || 1;
  return vec.map((v) => Number((v / mag).toFixed(6)));
}

export function toPgVectorLiteral(vec: number[]): string {
  return `[${vec.join(",")}]`;
}

@Injectable()
export class EmbeddingService {
  async generateEmbedding(text: string): Promise<number[]> {
    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey) {
      return buildDeterministic384Embedding(text);
    }

    try {
      const res = await fetch("https://api.openai.com/v1/embeddings", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model: "text-embedding-3-small",
          input: text,
          dimensions: VECTOR_DIMENSIONS,
        }),
      });
      if (!res.ok) {
        return buildDeterministic384Embedding(text);
      }
      const data = (await res.json()) as {
        data?: Array<{ embedding?: number[] }>;
      };
      const embedding = data.data?.[0]?.embedding;
      if (!embedding || embedding.length !== VECTOR_DIMENSIONS) {
        return buildDeterministic384Embedding(text);
      }
      return embedding;
    } catch {
      return buildDeterministic384Embedding(text);
    }
  }
}