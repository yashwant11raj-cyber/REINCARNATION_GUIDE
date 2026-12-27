/** Only allows paths inside this site, so a crafted link cannot send people elsewhere. */
export function safeNext(value: string | null | undefined): string {
  if (!value?.startsWith("/")) return "/";
  const base = "http://local.invalid";
  const url = new URL(value, base);
  return url.origin === base ? url.pathname + url.search : "/";
}
