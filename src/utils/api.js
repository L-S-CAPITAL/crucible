const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:5001/api";

async function request(path, options = {}) {
  const url = `${API_BASE}${path}`;
  const res = await fetch(url, {
    headers: { "Content-Type": "application/json", ...options.headers },
    ...options,
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: res.statusText }));
    throw new Error(err.error || `API error ${res.status}`);
  }
  return res.json();
}

// ─── LME Data ────────────────────────────────────

export async function fetchLMELatest() {
  return request("/lme/latest");
}

export async function fetchLMEDaily(days = 30) {
  return request(`/lme/daily?days=${days}`);
}

export async function fetchLMEMonthly(months = 12) {
  return request(`/lme/monthly?months=${months}`);
}

// ─── Portfolio persistence ──────────────────────

export async function fetchPortfolio(userId) {
  return request(`/portfolio/${encodeURIComponent(userId)}`);
}

export async function savePortfolio(userId, data) {
  return request(`/portfolio/${encodeURIComponent(userId)}`, {
    method: "PUT",
    body: JSON.stringify(data),
  });
}
