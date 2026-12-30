import assert from "node:assert/strict";
import test from "node:test";
import { calculateExpression } from "./calculator.js";

test("evaluates arithmetic with precedence and left associativity", () => {
  assert.equal(calculateExpression("2+3*4"), "14");
  assert.equal(calculateExpression("18/3/2"), "3");
  assert.equal(calculateExpression("8-3-2"), "3");
});

test("handles decimals, unary signs, and display operators", () => {
  assert.equal(calculateExpression("0.1+0.2"), "0.3");
  assert.equal(calculateExpression("-.5*2"), "-1");
  assert.equal(calculateExpression("1−2×3"), "-5");
  assert.equal(calculateExpression("1+-2"), "-1");
  assert.equal(calculateExpression("1/3"), "0.333333333333333");
  assert.equal(calculateExpression("1e-3*1000"), "1");
});

test("rejects incomplete, malformed, unsafe, and oversized expressions", () => {
  for (const expression of ["", "2+", "1..2", "2/0", "1+alert(1)", "1".repeat(65)]) {
    assert.throws(() => calculateExpression(expression), Error, expression || "empty expression");
  }
});
