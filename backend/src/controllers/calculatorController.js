import Calculation from "../models/Calculation.js";

const allowedOperators = new Set(["+", "-", "*", "/"]);
const MAX_ABS_VALUE = 1_000_000_000_000;

const toFiniteNumber = (value) => {
  const parsed = typeof value === "string" ? Number(value.trim()) : Number(value);
  return Number.isFinite(parsed) ? parsed : null;
};

const isOutOfRange = (value) => Math.abs(value) > MAX_ABS_VALUE;

const calculate = (num1, num2, operator) => {
  switch (operator) {
    case "+":
      return num1 + num2;
    case "-":
      return num1 - num2;
    case "*":
      return num1 * num2;
    case "/":
      if (num2 === 0) {
        throw new Error("Division by zero is not allowed.");
      }
      return num1 / num2;
    default:
      throw new Error("Unsupported operator.");
  }
};

const validateNumberRange = (value) => {
  if (!Number.isFinite(value)) {
    throw new Error("Calculation produced an invalid numeric result.");
  }

  if (isOutOfRange(value)) {
    throw new Error(`Input values are too large. Maximum absolute value is ${MAX_ABS_VALUE}.`);
  }
};

const tokenizeExpression = (rawExpression) => {
  const expression = String(rawExpression).replace(/\s+/g, "").replace(/[xX]/g, "*");

  if (!expression) {
    throw new Error("Expression is required.");
  }

  if (/[^0-9.+\-*/]/.test(expression)) {
    throw new Error("Expression contains unsupported characters.");
  }

  const tokens = [];
  let current = "";

  for (let i = 0; i < expression.length; i += 1) {
    const char = expression[i];
    const isOperator = allowedOperators.has(char);

    if (!isOperator) {
      current += char;
      continue;
    }

    // Support unary minus at the start or right after another operator.
    if (
      char === "-" &&
      (tokens.length === 0 || (typeof tokens[tokens.length - 1] === "string" && allowedOperators.has(tokens[tokens.length - 1])))
    ) {
      current += "-";
      continue;
    }

    if (!current || current === "-") {
      throw new Error("Invalid expression format.");
    }

    const parsed = Number(current);
    if (!Number.isFinite(parsed)) {
      throw new Error("Invalid number in expression.");
    }
    validateNumberRange(parsed);

    tokens.push(parsed, char);
    current = "";
  }

  if (!current || current === "-") {
    throw new Error("Expression cannot end with an operator.");
  }

  const lastParsed = Number(current);
  if (!Number.isFinite(lastParsed)) {
    throw new Error("Invalid number in expression.");
  }
  validateNumberRange(lastParsed);

  tokens.push(lastParsed);

  if (tokens.length % 2 === 0) {
    throw new Error("Invalid expression format.");
  }

  return tokens;
};

const evaluateTokens = (tokens) => {
  const working = [...tokens];

  for (let i = 1; i < working.length - 1; ) {
    const operator = working[i];
    if (operator !== "*" && operator !== "/") {
      i += 2;
      continue;
    }

    const result = calculate(working[i - 1], working[i + 1], operator);
    validateNumberRange(result);
    working.splice(i - 1, 3, result);
  }

  let result = working[0];
  for (let i = 1; i < working.length - 1; i += 2) {
    result = calculate(result, working[i + 1], working[i]);
    validateNumberRange(result);
  }

  return result;
};

const evaluateExpression = (rawExpression) => {
  const tokens = tokenizeExpression(rawExpression);
  return {
    expression: tokens
      .map((token) => (typeof token === "number" ? String(token) : token))
      .join(" "),
    result: evaluateTokens(tokens),
  };
};

export const createCalculation = async (req, res) => {
  try {
    const payload = req.body ?? {};
    let expression = "";
    let result = null;

    if (typeof payload.expression === "string") {
      const evaluated = evaluateExpression(payload.expression);
      expression = evaluated.expression;
      result = evaluated.result;
    } else {
      const num1 = toFiniteNumber(payload.num1);
      const num2 = toFiniteNumber(payload.num2);
      const operator =
        typeof payload.operator === "string" ? payload.operator.trim() : payload.operator;

      if (num1 === null || num2 === null || !allowedOperators.has(operator)) {
        return res.status(400).json({
          message:
            "Invalid input. Send { expression } or finite num1/num2 with operator as one of +, -, *, /.",
        });
      }

      validateNumberRange(num1);
      validateNumberRange(num2);
      result = calculate(num1, num2, operator);
      validateNumberRange(result);
      expression = `${num1} ${operator} ${num2}`;
    }

    const saved = await Calculation.create({ expression, result });

    return res.status(201).json(saved);
  } catch (error) {
    return res.status(400).json({ message: error.message });
  }
};

export const getHistory = async (_req, res) => {
  try {
    const history = await Calculation.find().sort({ createdAt: -1 }).limit(20);
    return res.status(200).json(history);
  } catch (error) {
    return res.status(500).json({ message: "Failed to fetch calculation history." });
  }
};
