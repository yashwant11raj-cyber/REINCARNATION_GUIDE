// Limits on what the API routes accept from a browser.

/** Reads a JSON body, or returns null if it is too big or not JSON. */
export async function readJson(request: Request, maxBytes = 32_000) {
  if (Number(request.headers.get("content-length")) > maxBytes) return null;
  const reader = request.body?.getReader();
  if (!reader) return null;

  const chunks: Uint8Array[] = [];
  let size = 0;
  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > maxBytes) {
        await reader.cancel();
        return null;
      }
      chunks.push(value);
    }
    return JSON.parse(await new Blob(chunks as BlobPart[]).text());
  } catch {
    return null;
  }
}

/** Removes control and invisible characters, which can hide instructions from a human reader. */
export function cleanText(value: unknown) {
  return typeof value === "string" ? value.replace(/(?![\n\t])[\p{Cc}\p{Cf}]/gu, "").trim() : "";
}
