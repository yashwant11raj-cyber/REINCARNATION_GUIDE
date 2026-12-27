// Makes one tiny Gemini request in the same format the drafter uses.
// Run:  node --env-file=.env.local scripts/check-gemini.mjs
const key = process.env.GEMINI_API_KEY;
const model = process.env.GEMINI_MODEL || "gemini-3.8-flash";

const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
  method: "POST",
  headers: { "x-goog-api-key": key ?? "", "Content-Type": "application/json" },
  body: JSON.stringify({
    contents: [{ parts: [{ text: "Reply with ok set to true." }] }],
    generationConfig: {
      responseFormat: {
        text: {
          mimeType: "APPLICATION_JSON",
          schema: { type: "object", properties: { ok: { type: "boolean" } }, required: ["ok"] },
        },
      },
    },
  }),
});
const body = await response.json();

if (response.ok) {
  const parts = body.candidates?.[0]?.content?.parts ?? [];
  console.log(`PASS  ${model} answered: ${parts.filter((p) => !p.thought).map((p) => p.text).join("")}`);
} else {
  console.log(`FAIL  ${model}: HTTP ${response.status} ${body.error?.message ?? ""}`);
  process.exitCode = 1;
}
