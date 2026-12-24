import assert from "node:assert/strict";
import { test } from "node:test";
import { containsLink, looksLikeSpam } from "../src/utils/spam.ts";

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

test("an e-mail address with an accent in its domain is not a link", () => {
  assert.equal(containsLink("Bonjour, écrire à jean@café.fr."), false);
  assert.equal(containsLink("écrire à jean@cafe.fr"), false);
  assert.equal(containsLink("voir café.fr"), true);
  assert.equal(containsLink("https://jean@café.fr"), true);
});
