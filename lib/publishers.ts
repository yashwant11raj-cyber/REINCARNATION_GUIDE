// Official places to read. Add a site here only if the publisher or author runs it.
export const OFFICIAL_SITES = [
  "webtoons.com",
  "tapas.io",
  "tappytoon.com",
  "manta.net",
  "pocketcomics.com",
  "page.kakao.com",
  "webtoon.kakao.com",
  "comic.naver.com",
  "series.naver.com",
  "mangaplus.shueisha.co.jp",
  "viz.com",
  "yenpress.com",
  "sevenseasentertainment.com",
  "kodansha.us",
  "comikey.com",
  "comic-walker.com",
  "j-novel.club",
  "syosetu.com",
  "royalroad.com",
  "webnovel.com",
  "wuxiaworld.com",
];

export function isOfficialLink(value: unknown) {
  if (typeof value !== "string") return false;
  const url = URL.parse(value);
  return (
    url?.protocol === "https:" &&
    !url.username &&
    OFFICIAL_SITES.some((site) => url.hostname === site || url.hostname.endsWith(`.${site}`))
  );
}
