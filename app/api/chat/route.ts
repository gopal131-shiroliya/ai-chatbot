import { google } from "@ai-sdk/google";
import { convertToModelMessages, streamText, type UIMessage } from "ai";

export const maxDuration = 30;

export async function POST(req: Request) {
  const body = (await req.json()) as { messages?: UIMessage[] };
  const messages = body.messages;

  if (!Array.isArray(messages)) {
    return new Response("Invalid request: messages must be an array.", {
      status: 400,
    });
  }

  const normalizedMessages = messages
    .map((message) => {
      const text = (message.parts ?? [])
        .filter((part) => part.type === "text")
        .map((part) => part.text)
        .join("\n")
        .trim();

      return {
        ...message,
        parts: text ? [{ type: "text" as const, text }] : [],
      };
    })
    .filter((message) => message.parts.length > 0 || message.role === "system");

  const result = streamText({
    model: google("gemini-3.6-flash"),
    messages: await convertToModelMessages(normalizedMessages),
  });
  return result.toUIMessageStreamResponse();
}
