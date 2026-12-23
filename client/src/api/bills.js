const API_BASE = "/api";

function friendlyErrorMessage(error) {
  const raw = typeof error === "string" ? error : "Something went wrong. Please try again.";
  if (/recurrenceAnchor|paymentHistory|dueDate|frequency|amount|category|name/i.test(raw)) {
    if (/dueDate/i.test(raw)) return "Enter a valid due date.";
    if (/amount/i.test(raw)) return "Enter a valid amount.";
    if (/frequency/i.test(raw)) return "Choose a valid frequency.";
    if (/name/i.test(raw)) return "Enter a bill name.";
    if (/category/i.test(raw)) return "Enter a category.";
    return "Please check the bill details and try again.";
  }
  return raw;
}

async function request(path, options = {}) {
  let response;
  try {
    response = await fetch(`${API_BASE}${path}`, {
      ...options,
      headers: {
        ...(options.body ? { "Content-Type": "application/json" } : {}),
        ...options.headers,
      },
    });
  } catch {
    throw new Error("Could not reach the server. Check that the backend is running.");
  }

  if (!response.ok) {
    let message = "Request failed. Please try again.";
    try {
      const body = await response.json();
      message = friendlyErrorMessage(body.error || message);
    } catch {
      // Use the generic message when the server response is not JSON.
    }
    throw new Error(message);
  }

  if (response.status === 204) return null;
  return response.json();
}

export const billsApi = {
  list: () => request("/bills"),
  dashboard: () => request("/dashboard"),
  create: (bill) => request("/bills", { method: "POST", body: JSON.stringify(bill) }),
  update: (id, bill) =>
    request(`/bills/${encodeURIComponent(id)}`, { method: "PUT", body: JSON.stringify(bill) }),
  remove: (id) => request(`/bills/${encodeURIComponent(id)}`, { method: "DELETE" }),
  pay: (id) => request(`/bills/${encodeURIComponent(id)}/pay`, { method: "POST" }),
};
