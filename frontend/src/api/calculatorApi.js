const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

const parseError = async (response, fallbackMessage) => {
  try {
    const body = await response.json();
    return body?.message || fallbackMessage;
  } catch {
    return fallbackMessage;
  }
};

export const createCalculation = async (expression) => {
  const response = await fetch(`${API_URL}/calculate`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ expression }),
  });

  if (!response.ok) {
    const message = await parseError(response, "Failed to calculate.");
    throw new Error(message);
  }

  return response.json();
};

export const fetchHistory = async () => {
  const response = await fetch(`${API_URL}/history`);
  if (!response.ok) {
    const message = await parseError(response, "Failed to fetch history.");
    throw new Error(message);
  }

  return response.json();
};
