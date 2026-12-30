import assert from "node:assert/strict";
import { test } from "node:test";

import { INTERESTS, isInterest, syncInterests } from "./site.ts";

test("only the five known interests are accepted from the address", () => {
  for (const { id } of INTERESTS) assert.equal(isInterest(id), true);
  for (const value of [
    "",
    "seo",
    "LOCAL-SEO",
    "website,local-seo",
    ["website"],
    1,
    null,
    undefined,
  ])
    assert.equal(isInterest(value), false);
});

test("a new service in the address replaces only the one the old address chose", () => {
  assert.deepEqual(syncInterests(["website"], "website", "local-seo"), ["local-seo"]);
  assert.deepEqual(syncInterests(["website"], "website", undefined), []);
  assert.deepEqual(syncInterests([], undefined, "follow-ups"), ["follow-ups"]);
});

test("the visitor's own choices survive, without duplicates", () => {
  assert.deepEqual(syncInterests(["website", "not-sure"], "website", "local-seo"), [
    "not-sure",
    "local-seo",
  ]);
  assert.deepEqual(syncInterests(["booking-crm"], undefined, "booking-crm"), ["booking-crm"]);
  assert.deepEqual(syncInterests(["booking-crm"], "website", undefined), ["booking-crm"]);
});
