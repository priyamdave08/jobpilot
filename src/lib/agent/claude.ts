import Anthropic from "@anthropic-ai/sdk";

const client = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

export const MODEL = "claude-sonnet-4-6";

export async function callClaude(
  systemPrompt: string,
  userMessage: string,
  maxTokens = 4096
): Promise<string> {
  const response = await client.messages.create({
    model: MODEL,
    max_tokens: maxTokens,
    system: systemPrompt,
    messages: [{ role: "user", content: userMessage }],
  });

  const block = response.content[0];
  if (block.type !== "text") {
    throw new Error("Unexpected response type from Claude");
  }
  return block.text;
}

export function extractJSON<T>(text: string): T {
  const cleaned = text
    .replace(/```json\n?/g, "")
    .replace(/```\n?/g, "")
    .trim();
  return JSON.parse(cleaned) as T;
}

export async function callClaudeJSON<T>(
  systemPrompt: string,
  userMessage: string,
  maxTokens = 4096
): Promise<T> {
  const text = await callClaude(
    systemPrompt + "\n\nRespond with ONLY valid JSON. No markdown, no explanation.",
    userMessage,
    maxTokens
  );

  try {
    return extractJSON<T>(text);
  } catch {
    const retry = await callClaude(
      systemPrompt +
        "\n\nYour previous response was not valid JSON. Respond with ONLY valid JSON.",
      userMessage,
      maxTokens
    );
    return extractJSON<T>(retry);
  }
}
