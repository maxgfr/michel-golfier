import assert from "node:assert/strict";
import { test } from "node:test";
import { looksLikeSpam } from "../src/utils/spam.ts";

test("a name of several short words is not spam", () => {
  for (const name of ["Al De La Cruz", "Jo De La Haye", "Jean-Marc De La Tour"]) {
    assert.equal(looksLikeSpam(name), false, name);
  }
});

test("letters mixed at random are still spam", () => {
  for (const text of ["aBcDeFgHiJkL", "AbCdEfGhIjKl", "qWxZrTyPlMkNbVcXsDfGhJkLq"]) {
    assert.equal(looksLikeSpam(text), true, text);
  }
});
