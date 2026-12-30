const MAX_EXPRESSION_LENGTH = 64;

export function calculateExpression(expression) {
  const input = expression
    .replace(/[×]/g, "*")
    .replace(/[÷]/g, "/")
    .replace(/[−]/g, "-")
    .replace(/\s/g, "");

  if (!input || input.length > MAX_EXPRESSION_LENGTH) {
    throw new Error(input ? "Expression is too long" : "Enter a calculation");
  }

  if (!/^[\d.eE+\-*/]+$/.test(input)) {
    throw new Error("Invalid characters");
  }

  let position = 0;

  function parseFactor() {
    const sign = input[position];
    if (sign === "+" || sign === "-") {
      position += 1;
      const value = parseFactor();
      return sign === "-" ? -value : value;
    }

    const number = input
      .slice(position)
      .match(/^(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?/);
    if (!number) {
      throw new Error("Invalid expression");
    }

    position += number[0].length;
    const value = Number(number[0]);
    if (!Number.isFinite(value)) {
      throw new Error("Invalid number");
    }
    return value;
  }

  function parseTerm() {
    let value = parseFactor();

    while (input[position] === "*" || input[position] === "/") {
      const operator = input[position];
      position += 1;
      const next = parseFactor();

      if (operator === "/" && next === 0) {
        throw new Error("Cannot divide by zero");
      }

      value = operator === "*" ? value * next : value / next;
    }

    return value;
  }

  function parseSum() {
    let value = parseTerm();

    while (input[position] === "+" || input[position] === "-") {
      const operator = input[position];
      position += 1;
      const next = parseTerm();
      value = operator === "+" ? value + next : value - next;
    }

    return value;
  }

  const answer = parseSum();
  if (position !== input.length) {
    throw new Error("Invalid expression");
  }
  if (!Number.isFinite(answer)) {
    throw new Error("Result is outside the supported range");
  }

  return Number.parseFloat(answer.toPrecision(15)).toString();
}
