/** True when a browser says the request was sent by another website. */
export function fromOtherSite(request: Request) {
  const origin = request.headers.get("origin");
  return origin !== null && URL.parse(origin)?.host !== request.headers.get("host");
}
