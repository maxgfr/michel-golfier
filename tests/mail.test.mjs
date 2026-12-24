import assert from "node:assert/strict";
import { test } from "node:test";
import { generateMailTemplate, generateMailText } from "../src/utils/mail.ts";

test("the plain text of a mail says what the visitor typed", () => {
  const message = "J'aime <3 vos livres\nTome 1 & 2 : 3 > 2";
  const body = generateMailText("Zoé", "zoe@example.fr", message);
  assert.ok(body.includes(message), body);
  assert.ok(body.includes("Nom: Zoé"));
  assert.ok(body.includes("Email: zoe@example.fr"));
});

test("the HTML of a mail never runs what the visitor typed", () => {
  const html = generateMailTemplate("a", "b@c.fr", "<script>alert(1)</script>");
  assert.ok(!html.includes("<script"), html);
});
