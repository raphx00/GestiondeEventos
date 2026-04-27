import axios from "axios";

// In development, Vite proxies /api → http://127.0.0.1:8000/api,
// so we just use a relative path "/api". No cross-origin, no CORS issues.
// In production, set VITE_API_URL to the real backend URL.
const API_BASE_URL = import.meta.env.VITE_API_URL || "/api";

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: { "Content-Type": "application/json" },
});

// Attach JWT token to every request automatically
apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem("access_token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// --- Token refresh logic ---
let isRefreshing = false;
let failedQueue: Array<{
  resolve: (token: string) => void;
  reject: (error: unknown) => void;
}> = [];

function processQueue(error: unknown, token: string | null) {
  failedQueue.forEach((prom) => {
    if (token) prom.resolve(token);
    else prom.reject(error);
  });
  failedQueue = [];
}

// Handle 401 responses: try to refresh the token before giving up.
// Skip refresh for auth endpoints — a failed login should show an error, not redirect.
apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    const url = originalRequest?.url || "";
    const isAuthEndpoint =
      url.includes("/auth/login") ||
      url.includes("/auth/register") ||
      url.includes("/auth/verify") ||
      url.includes("/auth/resend-code") ||
      url.includes("/auth/refresh");

    if (error.response?.status !== 401 || isAuthEndpoint || originalRequest._retry) {
      return Promise.reject(error);
    }

    // Try refreshing the token
    const refreshToken = localStorage.getItem("refresh_token");
    if (!refreshToken) {
      clearSession();
      return Promise.reject(error);
    }

    if (isRefreshing) {
      // Queue this request until the refresh completes
      return new Promise((resolve, reject) => {
        failedQueue.push({
          resolve: (token: string) => {
            originalRequest.headers.Authorization = `Bearer ${token}`;
            resolve(apiClient(originalRequest));
          },
          reject: (err: unknown) => reject(err),
        });
      });
    }

    isRefreshing = true;
    originalRequest._retry = true;

    try {
      const { data } = await axios.post(`${API_BASE_URL}/auth/refresh/`, {
        refresh: refreshToken,
      });
      const newAccess = data.access;
      localStorage.setItem("access_token", newAccess);
      if (data.refresh) {
        localStorage.setItem("refresh_token", data.refresh);
      }
      processQueue(null, newAccess);
      originalRequest.headers.Authorization = `Bearer ${newAccess}`;
      return apiClient(originalRequest);
    } catch (refreshError) {
      processQueue(refreshError, null);
      clearSession();
      return Promise.reject(refreshError);
    } finally {
      isRefreshing = false;
    }
  }
);

function clearSession() {
  localStorage.removeItem("access_token");
  localStorage.removeItem("refresh_token");
  localStorage.removeItem("user");
  window.location.href = "/login";
}

// Helper: unwrap paginated responses (DRF returns { count, next, previous, results })
function unwrapPaginated<T>(data: T[] | { results: T[] }): T[] {
  if (Array.isArray(data)) return data;
  if (data && "results" in data) return data.results;
  return [];
}

// ── Auth ─────────────────────────────────────────────

export async function login(email: string, password: string) {
  const { data } = await apiClient.post("/auth/login/", { email, password });
  return data;
}

export async function registerUser(
  firstName: string,
  lastName: string,
  nationalId: string,
  email: string,
  password: string
) {
  const { data } = await apiClient.post("/auth/register/", {
    first_name: firstName,
    last_name: lastName,
    national_id: nationalId,
    email,
    password,
  });
  return data;
}

export async function verifyCode(email: string, code: string) {
  const { data } = await apiClient.post("/auth/verify/", { email, code });
  return data;
}

export async function resendCode(email: string) {
  const { data } = await apiClient.post("/auth/resend-code/", { email });
  return data;
}

export async function getUserProfile() {
  const { data } = await apiClient.get("/auth/me/");
  return data;
}

// ── Profile ──────────────────────────────────────────

export async function getProfile() {
  const { data } = await apiClient.get("/auth/profile/");
  return data;
}

export async function updateProfile(profileData: {
  first_name: string;
  last_name: string;
}) {
  const { data } = await apiClient.put("/auth/profile/", profileData);
  return data;
}

// ── Tickets ──────────────────────────────────────────

export async function getTickets() {
  const { data } = await apiClient.get("/tickets/");
  return data;
}

export async function buyTicket(ticketId: number, quantity: number) {
  const { data } = await apiClient.post(`/tickets/${ticketId}/buy/`, { quantity });
  return data;
}

export async function getUserTickets() {
  const { data } = await apiClient.get("/tickets/my/");
  return unwrapPaginated(data);
}

// ── Dashboard (Admin / Staff) ────────────────────────

export async function getDashboardData() {
  const { data } = await apiClient.get("/finances/dashboard/");
  return data;
}

// ── Expenses ─────────────────────────────────────────

export async function getExpenses() {
  const { data } = await apiClient.get("/finances/expenses/");
  return unwrapPaginated(data);
}

export async function createExpense(expense: {
  category: string;
  amount: number;
  date: string;
  description: string;
}) {
  const { data } = await apiClient.post("/finances/expenses/", expense);
  return data;
}

export async function deleteExpense(id: number) {
  await apiClient.delete(`/finances/expenses/${id}/`);
}

// ── Staff (Admin only) ──────────────────────────────

export async function getStaff() {
  const { data } = await apiClient.get("/auth/staff/");
  return unwrapPaginated(data);
}

export async function deleteStaff(id: number) {
  await apiClient.delete(`/auth/staff/${id}/`);
}

// ── Metadata ────────────────────────────────────────

export async function getExpenseCategories(): Promise<string[]> {
  const { data } = await apiClient.options("/finances/expenses/");
  const choices = data?.actions?.POST?.category?.choices;
  if (Array.isArray(choices)) {
    return choices.map((c: { value: string }) => c.value);
  }
  return [];
}

export { apiClient };
