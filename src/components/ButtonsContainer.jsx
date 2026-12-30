
import { memo } from "react";

const buttons = [
  { label: "AC", action: "clear", type: "utility", ariaLabel: "Clear" },
  { label: "⌫", action: "backspace", type: "utility", ariaLabel: "Backspace" },
  { label: "%", action: "percent", type: "utility", ariaLabel: "Percent" },
  { label: "÷", value: "/", type: "operator", ariaLabel: "Divide" },

  { label: "7", action: "digit", type: "number" },
  { label: "8", action: "digit", type: "number" },
  { label: "9", action: "digit", type: "number" },
  { label: "×", value: "*", type: "operator", ariaLabel: "Multiply" },

  { label: "4", action: "digit", type: "number" },
  { label: "5", action: "digit", type: "number" },
  { label: "6", action: "digit", type: "number" },
  { label: "−", value: "-", type: "operator", ariaLabel: "Subtract" },

  { label: "1", action: "digit", type: "number" },
  { label: "2", action: "digit", type: "number" },
  { label: "3", action: "digit", type: "number" },
  { label: "+", value: "+", type: "operator", ariaLabel: "Add" },

  { label: "±", action: "sign", type: "utility", ariaLabel: "Change sign" },
  { label: "0", action: "digit", type: "number" },
  { label: ".", action: "digit", type: "number" },
  { label: "=", action: "equal", type: "equal", ariaLabel: "Calculate" },
];

function ButtonsContainer({
  operatorClick,
  handleClick,
  handleEqual,
  clear,
  backspace,
  applyPercent,
  toggleSign,
}) {
  return (
    <div className="buttons-container">
      {buttons.map((button) => (
        <button
          key={button.label}
          type="button"
          className={`calc-button ${button.type} ${button.action === "clear" ? "clear-btn" : ""}`}
          aria-label={button.ariaLabel || button.label}
          onClick={() => {
            if (button.action === "clear") {
              clear();
            } else if (button.action === "backspace") {
              backspace();
            } else if (button.action === "percent") {
              applyPercent();
            } else if (button.action === "sign") {
              toggleSign();
            } else if (button.type === "operator") {
              operatorClick(button.value);
            } else if (button.type === "equal") {
              handleEqual();
            } else {
              handleClick(button.label);
            }
          }}
        >
          {button.label}
        </button>
      ))}
    </div>
  );
}

export default memo(ButtonsContainer);
