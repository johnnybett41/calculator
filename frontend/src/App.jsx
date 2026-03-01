import { useEffect, useState } from "react";
import { createCalculation, fetchHistory } from "./api/calculatorApi";

const buttons = [
  "C",
  "DEL",
  "/",
  "*",
  "7",
  "8",
  "9",
  "-",
  "4",
  "5",
  "6",
  "+",
  "1",
  "2",
  "3",
  "=",
  "0",
  ".",
];

const operators = new Set(["+", "-", "*", "/"]);

export default function App() {
  const [display, setDisplay] = useState("0");
  const [history, setHistory] = useState([]);
  const [error, setError] = useState("");
  const [historyError, setHistoryError] = useState("");
  const [isHistoryLoading, setIsHistoryLoading] = useState(true);
  const [isCalculating, setIsCalculating] = useState(false);

  useEffect(() => {
    loadHistory();
  }, []);

  const loadHistory = async () => {
    setIsHistoryLoading(true);
    setHistoryError("");
    try {
      const data = await fetchHistory();
      setHistory(data);
    } catch {
      setHistoryError("Could not load history.");
    } finally {
      setIsHistoryLoading(false);
    }
  };

  const clear = () => {
    setDisplay("0");
    setError("");
  };

  const deleteLast = () => {
    setDisplay((prev) => {
      if (prev.length <= 1) return "0";
      return prev.slice(0, -1);
    });
  };

  const append = (value) => {
    setError("");

    setDisplay((prev) => {
      if (prev === "0" && value !== ".") {
        return value;
      }

      if (operators.has(value)) {
        const lastChar = prev[prev.length - 1];
        if (operators.has(lastChar)) {
          return prev.slice(0, -1) + value;
        }
      }

      if (value === ".") {
        const parts = prev.split(/[+\-*/]/);
        const activePart = parts[parts.length - 1];
        if (activePart.includes(".")) return prev;
      }

      return prev + value;
    });
  };

  const canEvaluate = (expression) => {
    const normalized = expression.trim();
    if (!normalized) return false;
    if (/[+\-*/.]$/.test(normalized)) return false;
    if (!/\d/.test(normalized)) return false;
    return true;
  };

  const calculate = async () => {
    if (isCalculating) return;

    if (!canEvaluate(display)) {
      setError("Enter a valid expression (e.g. 12+3*4).");
      return;
    }

    try {
      setIsCalculating(true);
      const result = await createCalculation(display);
      setDisplay(String(result.result));
      setHistory((prev) => [result, ...prev].slice(0, 20));
      setError("");
    } catch (e) {
      setError(e.message);
    } finally {
      setIsCalculating(false);
    }
  };

  const onButtonClick = (value) => {
    if (value === "C") return clear();
    if (value === "DEL") return deleteLast();
    if (value === "=") return calculate();
    return append(value);
  };

  useEffect(() => {
    const onKeyDown = (event) => {
      const { key } = event;

      if (isCalculating) return;

      if (/^\d$/.test(key)) {
        append(key);
        return;
      }

      if (operators.has(key) || key === ".") {
        append(key);
        return;
      }

      if (key === "x" || key === "X") {
        append("*");
        return;
      }

      if (key === "Enter" || key === "=") {
        event.preventDefault();
        calculate();
        return;
      }

      if (key === "Backspace") {
        event.preventDefault();
        deleteLast();
        return;
      }

      if (key === "Escape") {
        event.preventDefault();
        clear();
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [display, isCalculating]);

  return (
    <main className="page">
      <section className="calculator-shell">
        <div className="screen-wrap">
          <p className="label">Calculator</p>
          <h1 className="screen">{display}</h1>
          {error && <p className="error">{error}</p>}
        </div>

        <div className="buttons-grid">
          {buttons.map((btn) => (
            <button
              key={btn}
              type="button"
              className={`btn ${operators.has(btn) || btn === "=" ? "accent" : ""}`}
              disabled={isCalculating}
              onClick={() => onButtonClick(btn)}
            >
              {btn}
            </button>
          ))}
        </div>
      </section>

      <aside className="history-shell">
        <h2>Recent Calculations</h2>
        {isHistoryLoading && <p className="empty">Loading history...</p>}
        {!isHistoryLoading && historyError && <p className="error">{historyError}</p>}
        {!isHistoryLoading && !historyError && history.length === 0 && (
          <p className="empty">No history yet.</p>
        )}
        <ul>
          {history.map((item) => (
            <li key={item._id}>
              <span>{item.expression}</span>
              <strong>= {item.result}</strong>
            </li>
          ))}
        </ul>
      </aside>
    </main>
  );
}
