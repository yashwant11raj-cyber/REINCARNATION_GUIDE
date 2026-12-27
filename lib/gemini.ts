// Server only: reads GEMINI_API_KEY. Never import this from a "use client" file.
export const DEFAULT_MODEL = "gemini-3.8-flash";

export class GeminiError extends Error {
  status: number;
  constructor(message: string, status = 502) {
    super(message);
    this.status = status;
  }
}

export async function generateJson(system: string, user: string, schema: object): Promise<unknown> {
  const key = process.env.GEMINI_API_KEY;
  if (!key) throw new GeminiError("GEMINI_API_KEY is missing in .env.local", 500);
  const model = process.env.GEMINI_MODEL || DEFAULT_MODEL;

  const response = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`,
    {
      method: "POST",
      headers: { "x-goog-api-key": key, "Content-Type": "application/json" },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: system }] },
        contents: [{ role: "user", parts: [{ text: user }] }],
        generationConfig: {
          responseFormat: { text: { mimeType: "APPLICATION_JSON", schema } },
        },
      }),
      signal: AbortSignal.timeout(55_000),
    },
  ).catch(() => {
    throw new GeminiError("Gemini did not answer in time. Try again with shorter notes.");
  });

  if (!response.ok) {
    console.error("Gemini", response.status, await response.text());
    if (response.status === 429) throw new GeminiError("Gemini free limit reached. Try again later.", 429);
    throw new GeminiError(`Gemini error ${response.status}. Details are in the terminal.`);
  }

  const body = await response.json();
  const parts: { text?: string; thought?: boolean }[] = body.candidates?.[0]?.content?.parts ?? [];
  const text = parts.filter((part) => !part.thought).map((part) => part.text ?? "").join("");
  try {
    return JSON.parse(text);
  } catch {
    console.error("Gemini reply was not JSON", body.candidates?.[0]?.finishReason, body.promptFeedback);
    throw new GeminiError("Gemini returned no usable draft. Try rewording the notes.");
  }
}
