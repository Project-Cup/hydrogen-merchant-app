import Anthropic from "@anthropic-ai/sdk";
import { getScenario } from "@/lib/scenarios";

export const runtime = "nodejs";

type ChatMessage = { role: "user" | "assistant"; content: string };

type ChatRequest = {
  scenarioId: string;
  messages: ChatMessage[];
};

export async function POST(request: Request) {
  if (!process.env.ANTHROPIC_API_KEY) {
    return Response.json(
      { error: "ANTHROPIC_API_KEY is not configured on the server." },
      { status: 500 },
    );
  }

  let body: ChatRequest;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const scenario = getScenario(body.scenarioId);
  if (!scenario) {
    return Response.json({ error: `Unknown scenarioId: ${body.scenarioId}` }, { status: 400 });
  }

  if (!Array.isArray(body.messages) || body.messages.length === 0) {
    return Response.json({ error: "messages must be a non-empty array." }, { status: 400 });
  }

  const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

  try {
    const response = await client.messages.create({
      model: "claude-sonnet-4-6",
      max_tokens: 1024,
      system: scenario.systemPrompt,
      messages: body.messages.map((m) => ({ role: m.role, content: m.content })),
    });

    const text = response.content
      .filter((block): block is Anthropic.TextBlock => block.type === "text")
      .map((block) => block.text)
      .join("");

    return Response.json({
      reply: text,
      usage: response.usage,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown error calling Claude.";
    return Response.json({ error: message }, { status: 502 });
  }
}
