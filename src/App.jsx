
import { useCallback, useEffect, useState } from "react";
import ButtonsContainer from "./components/ButtonsContainer";
import DisplayContainer from "./components/DisplayContainer";
import { calculateExpression } from "./calculator";
import "./style.css";

const MAX_EXPRESSION_LENGTH = 64;
const MAX_HISTORY_ITEMS = 20;
const operators = ["+", "-", "*", "/"];

function currentOperand(expression) {
  return expression.match(/(?:^|[+\-*/])(-?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?)$/i)?.[1] ?? "";
}

function App() {
  const [display, setDisplay] = useState("");
  const [result, setResult] = useState("");
  const [error, setError] = useState("");
  const [isResultCurrent, setIsResultCurrent] = useState(false);
  const [history, setHistory] = useState([]);
  const [showHistory, setShowHistory] = useState(false);

  const handleClick = useCallback((value) => {
    setError("");
    setResult("");
    setIsResultCurrent(false);

    const expression = isResultCurrent ? "" : display;
    const operand = currentOperand(expression);
    let nextExpression;

    if (value === ".") {
      if (operand.includes(".")) return;
      nextExpression = expression + (operand === "" || operand === "-" ? "0." : ".");
    } else if ((operand === "0" || operand === "-0") && value !== "0") {
      nextExpression = expression.slice(0, -1) + value;
    } else if (operand === "0" || operand === "-0") {
      return;
    } else {
      nextExpression = expression + value;
    }

    if (nextExpression.length > MAX_EXPRESSION_LENGTH) {
      setError("Expression is too long");
      return;
    }
    setDisplay(nextExpression);
  }, [display, isResultCurrent]);

  const operatorClick = useCallback((operator) => {
    setError("");
    setResult("");
    setIsResultCurrent(false);

    let expression = isResultCurrent ? result : display;
    if (!expression) {
      setDisplay(operator === "-" ? "-" : "");
      return;
    }

    let last = expression.slice(-1);
    const endsWithUnaryMinus = /(?:^|[+\-*/])-$/.test(expression);

    if (endsWithUnaryMinus) {
      expression = expression.slice(0, -1);
      last = expression.slice(-1);
    }

    const nextExpression = /[+\-*/]$/.test(expression)
      ? operator === "-" && last !== "-"
        ? expression + operator
        : expression.slice(0, -1) + operator
      : expression + operator;

    if (nextExpression.length > MAX_EXPRESSION_LENGTH) {
      setError("Expression is too long");
      return;
    }
    setDisplay(nextExpression);
  }, [display, isResultCurrent, result]);

  const toggleSign = useCallback(() => {
    setError("");
    setResult("");
    setIsResultCurrent(false);

    const expression = isResultCurrent ? result : display;
    let nextExpression;
    if (!expression) {
      nextExpression = "-";
    } else if (/[+\-*/]$/.test(expression)) {
      nextExpression = /(?:^|[+\-*/])-$/.test(expression)
        ? expression.slice(0, -1)
        : expression + "-";
    } else {
      const operand = currentOperand(expression);
      if (!operand) return;
      const start = expression.length - operand.length;
      const changedOperand = operand.startsWith("-") ? operand.slice(1) : `-${operand}`;
      nextExpression = expression.slice(0, start) + changedOperand;
    }

    if (nextExpression.length > MAX_EXPRESSION_LENGTH) {
      setError("Expression is too long");
      return;
    }
    setDisplay(nextExpression);
  }, [display, isResultCurrent, result]);

  const applyPercent = useCallback(() => {
    setError("");
    setResult("");
    setIsResultCurrent(false);

    const expression = isResultCurrent ? result : display;
    const operand = currentOperand(expression);
    if (!operand || operand === "-") return;

    const start = expression.length - operand.length;
    const percentage = Number(operand) / 100;
    const formatted = Number.parseFloat(percentage.toPrecision(15)).toString();
    const nextExpression = expression.slice(0, start) + formatted;
    if (nextExpression.length > MAX_EXPRESSION_LENGTH) {
      setError("Expression is too long");
      return;
    }
    setDisplay(nextExpression);
  }, [display, isResultCurrent, result]);

  const handleEqual = useCallback(() => {
    if (!display || isResultCurrent) return;

    try {
      const answer = calculateExpression(display);
      setResult(answer);
      setError("");
      setIsResultCurrent(true);
      setHistory((previous) => [
        { expression: display, answer },
        ...previous.filter((item) => item.expression !== display || item.answer !== answer),
      ].slice(0, MAX_HISTORY_ITEMS));
    } catch (calculationError) {
      setError(calculationError.message);
      setResult("");
    }
  }, [display, isResultCurrent]);

  const clear = useCallback(() => {
    setDisplay("");
    setResult("");
    setError("");
    setIsResultCurrent(false);
  }, []);

  const backspace = useCallback(() => {
    setDisplay((previous) => (isResultCurrent ? "" : previous.slice(0, -1)));
    setResult("");
    setError("");
    setIsResultCurrent(false);
  }, [isResultCurrent]);

  const restoreHistoryItem = useCallback((item) => {
    setDisplay(item.expression);
    setResult(item.answer);
    setError("");
    setIsResultCurrent(true);
    setShowHistory(false);
  }, []);

  useEffect(() => {
    function handleKeyDown(e) {
      if (e.altKey || e.ctrlKey || e.metaKey) return;

      if (/^[0-9.]$/.test(e.key)) {
        handleClick(e.key);
      } else if (operators.includes(e.key)) {
        operatorClick(e.key);
      } else if (e.key === "%") {
        applyPercent();
      } else if (e.key === "F9") {
        toggleSign();
      } else if (e.key === "Enter" || e.key === "=") {
        e.preventDefault();
        handleEqual();
      } else if (e.key === "Backspace") {
        e.preventDefault();
        backspace();
      } else if (e.key === "Escape") {
        e.preventDefault();
        clear();
      }
    }

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [applyPercent, backspace, clear, handleClick, handleEqual, operatorClick, toggleSign]);

  return (
    <main className="app">
      <div className="calculator">
        <header className="calculator-header">
          <div>
            <span className="eyebrow">SMART CALCULATOR</span>
            <h1>Calculator</h1>
          </div>
          <button
            type="button"
            className="history-toggle"
            aria-expanded={showHistory}
            aria-controls="calculation-history"
            onClick={() => setShowHistory((visible) => !visible)}
          >
            {showHistory ? "Hide history" : "History"}
          </button>
        </header>

        <DisplayContainer
          display={display}
          result={result}
          error={error}
        />

        <ButtonsContainer
          operatorClick={operatorClick}
          handleClick={handleClick}
          handleEqual={handleEqual}
          clear={clear}
          backspace={backspace}
          applyPercent={applyPercent}
          toggleSign={toggleSign}
        />

        {showHistory && (
          <section className="history" id="calculation-history" aria-label="Calculation history">
            <div className="history-heading">
              <h2>Recent calculations</h2>
              {history.length > 0 && (
                <button type="button" className="clear-history" onClick={() => setHistory([])}>
                  Clear
                </button>
              )}
            </div>
            {history.length === 0 ? (
              <p className="history-empty">Your calculations will appear here.</p>
            ) : (
              <ul className="history-list">
                {history.map((item, index) => (
                  <li key={`${item.expression}-${item.answer}-${index}`}>
                    <button
                      type="button"
                      className="history-item"
                      onClick={() => restoreHistoryItem(item)}
                    >
                      <span>{item.expression.replace(/\*/g, "×").replace(/\//g, "÷")}</span>
                      <strong>{item.answer}</strong>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </section>
        )}

        <footer>
          <span>Keyboard: 0–9, operators, Enter, Backspace, Esc</span>
          <span>F9 changes sign · % converts to percent</span>
        </footer>
      </div>
    </main>
  );
}

export default App;
