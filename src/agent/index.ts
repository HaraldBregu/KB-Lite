import OpenAI from "openai";
import path from "path";
import { retrieve } from "./retrieval.js";
import { config } from "../config.js";

const openai = new OpenAI({ apiKey: config.openaiApiKey });

// ── Tool schema ────────────────────────────────────────────────────────────

const TOOLS: OpenAI.ChatCompletionTool[] = [
  {
    type: "function",
    function: {
      name: "search_kb",
      description:
        "Search the local knowledge base. " +
        "Always call this before answering — never rely on general knowledge. " +
        "Call multiple times with different queries for complex questions.",
      parameters: {
        type: "object",
        properties: {
          query: {
            type: "string",
            description: "Specific search query (1-2 focused sentences)",
          },
          top_k: {
            type: "number",
            description: "Number of results (default 6, max 10)",
          },
        },
        required: ["query"],
      },
    },
  },
];

const SYSTEM = `You are a helpful assistant with access to a private knowledge base.

Instructions:
- Always search the knowledge base before answering factual questions.
- You may call search_kb multiple times with different queries to gather complete context.
- Cite the source file for every claim, formatted as [filename].
- If the knowledge base does not contain the answer, say so explicitly.
- Be concise and precise. Do not pad answers.`;

// ── Response types ─────────────────────────────────────────────────────────

export interface AskResult {
  answer:      string;
  sources:     string[];
  searchCount: number;
}

// ── Non-streaming ask ──────────────────────────────────────────────────────

export async function ask(userQuery: string): Promise<AskResult> {
  const messages: OpenAI.ChatCompletionMessageParam[] = [
    { role: "system", content: SYSTEM },
    { role: "user", content: userQuery },
  ];
  const sources = new Set<string>();
  let searchCount = 0;
  let answer = "";

  while (true) {
    const res = await openai.chat.completions.create({
      model:      "gpt-4o",
      max_tokens: 2048,
      tools:      TOOLS,
      messages,
    });

    const choice = res.choices[0];

    if (choice.finish_reason === "tool_calls" && choice.message.tool_calls) {
      messages.push(choice.message);

      for (const toolCall of choice.message.tool_calls) {
        const { query, top_k } = JSON.parse(toolCall.function.arguments) as {
          query: string;
          top_k?: number;
        };
        searchCount++;

        const hits = await retrieve(query, Math.min(top_k ?? config.searchTopK, 10));
        hits.forEach((h) => sources.add(h.sourceFile));

        const content =
          hits.length === 0
            ? "No results found."
            : hits
                .map((h, i) => {
                  const name = path.basename(h.sourceFile);
                  return `[${i + 1}] ${name}\n${h.text}`;
                })
                .join("\n\n---\n\n");

        messages.push({
          role:         "tool",
          tool_call_id: toolCall.id,
          content,
        });
      }
      continue;
    }

    // Final answer
    answer = choice.message.content ?? "";
    break;
  }

  return { answer, sources: [...sources], searchCount };
}

// ── Streaming ask ──────────────────────────────────────────────────────────

export async function askStreaming(
  userQuery:     string,
  onToken:       (t: string) => void,
  onSearchStart: (q: string, n: number) => void
): Promise<AskResult> {
  const messages: OpenAI.ChatCompletionMessageParam[] = [
    { role: "system", content: SYSTEM },
    { role: "user", content: userQuery },
  ];
  const sources = new Set<string>();
  let searchCount = 0;
  let answer = "";

  // Agentic tool-use loop (non-streamed tool calls, streamed final answer)
  while (true) {
    const res = await openai.chat.completions.create({
      model:      "gpt-4o",
      max_tokens: 2048,
      tools:      TOOLS,
      messages,
    });

    const choice = res.choices[0];

    if (choice.finish_reason === "tool_calls" && choice.message.tool_calls) {
      messages.push(choice.message);

      for (const toolCall of choice.message.tool_calls) {
        const { query, top_k } = JSON.parse(toolCall.function.arguments) as {
          query: string;
          top_k?: number;
        };
        searchCount++;
        onSearchStart(query, searchCount);

        const hits = await retrieve(query, Math.min(top_k ?? config.searchTopK, 10));
        hits.forEach((h) => sources.add(h.sourceFile));

        const content =
          hits.length === 0
            ? "No results found."
            : hits
                .map((h, i) => `[${i + 1}] ${path.basename(h.sourceFile)}\n${h.text}`)
                .join("\n\n---\n\n");

        messages.push({
          role:         "tool",
          tool_call_id: toolCall.id,
          content,
        });
      }
      continue;
    }

    // Stream the final answer
    const stream = await openai.chat.completions.create({
      model:      "gpt-4o",
      max_tokens: 2048,
      messages,
      stream:     true,
    });

    for await (const chunk of stream) {
      const delta = chunk.choices[0]?.delta?.content;
      if (delta) {
        onToken(delta);
        answer += delta;
      }
    }
    break;
  }

  return { answer, sources: [...sources], searchCount };
}
