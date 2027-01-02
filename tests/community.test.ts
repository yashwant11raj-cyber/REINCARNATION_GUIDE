import assert from "node:assert/strict";
import { test } from "node:test";
import { discordInvite } from "../lib/community.ts";
import { fromOtherSite } from "../lib/http.ts";

test("only this site and real Discord invites are accepted", () => {
  const request = (origin?: string) =>
    new Request("http://localhost:3000/api", { headers: { host: "localhost:3000", ...(origin && { origin }) } });
  assert.equal(fromOtherSite(request("http://localhost:3000")), false);
  assert.equal(fromOtherSite(request("https://evil.example")), true);
  assert.equal(fromOtherSite(request("null")), true);
  assert.ok(discordInvite("https://discord.gg/abc123"));
  assert.equal(discordInvite("https://discord.gg.evil.com/abc"), undefined);
  assert.equal(discordInvite("javascript:alert(1)"), undefined);
});
