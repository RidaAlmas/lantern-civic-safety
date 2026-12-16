// Run:  npm test   (needs Node 22.6 or newer)
import test from "node:test";
import assert from "node:assert/strict";
import { detectGaps, combine, classify } from "../lib/classify.ts";

test("'follow our page' is social media, not stalking (a real bug found in testing)", () => {
  assert.deepEqual(detectGaps("Please follow our page for updates."), []);
});
test("dark chocolate is not a lighting problem", () => {
  assert.deepEqual(detectGaps("Dark chocolate is my favourite dessert."), []);
});
test("'delight' does not match 'light'", () => {
  assert.deepEqual(detectGaps("I love the delight of eating ice cream."), []);
});
test("a broken streetlight is a lighting problem", () => {
  assert.deepEqual(detectGaps("The streetlight near the market has been broken for a week."), ["lighting_gap"]);
});
test("men commenting on girls is harassment", () => {
  assert.deepEqual(detectGaps("A group of men keep commenting on girls near the bus stop."), ["surveillance_gap"]);
});
test("Hinglish: no light in the lane", () => {
  assert.deepEqual(detectGaps("Is gali mein light nahi hai"), ["lighting_gap"]);
});
test("no text and no chosen type is rejected", () => {
  assert.equal(combine("", ""), null);
});
test("a chosen type works without any text", () => {
  const t = combine("", "groping");
  assert.ok(t && t.gaps.includes("surveillance_gap") && t.severity >= 0.9);
});
test("severity never goes above 1", () => {
  const t = classify("dark deserted road, a man followed me for days at night");
  assert.ok(t && t.severity <= 1);
});
