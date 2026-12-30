
function DisplayContainer({
  display,
  result,
  error,
}) {
  return (
    <div className="display-container">
      <div className="display-screen">
        <div className="display-expression" aria-label="Current calculation" aria-live="polite">
          {(display || "0").replace(/\*/g, "×").replace(/\//g, "÷").replace(/-/g, "−")}
        </div>

        <div className={`display-result ${error ? "error" : ""}`} role={error ? "alert" : "status"}>
          {error || (result ? `= ${result}` : "Ready to calculate")}
        </div>
      </div>
    </div>
  );
}

export default DisplayContainer;
