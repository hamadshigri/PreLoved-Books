const API_URL = process.env.NEXT_PUBLIC_API_URL;

async function request(path, options = {}) {
  if (!API_URL) throw new Error("NEXT_PUBLIC_API_URL is not configured.");

  const headers = { Accept: "application/json" };
  if (options.body !== undefined) headers["Content-Type"] = "application/json";
  if (options.token) headers.Authorization = "Bearer " + options.token;

  const response = await fetch(API_URL + path, {
    method: options.method || "GET",
    headers,
    body: options.body === undefined ? undefined : JSON.stringify(options.body),
    cache: "no-store",
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok)
    throw new Error(data.message || "The request could not be completed.");
  return data;
}

export function getAvailableBooks(filters = {}, { page = 1, limit = 8 } = {}) {
  const params = new URLSearchParams();
  Object.entries(filters).forEach(([key, value]) => {
    if (value !== "" && value !== undefined && value !== null)
      params.set(key, value);
  });
  params.set("page", String(page));
  params.set("limit", String(limit));
  const query = params.toString();
  return request("/api/books" + (query ? "?" + query : ""));
}

export function getBookAuthorSuggestions() {
  return request("/api/books/suggestions/authors");
}

export function getBookById(id) {
  return request("/api/books/" + encodeURIComponent(id));
}

export function getSavedBooks(token) {
  return request("/api/books/saved", { token });
}

export function saveBookForLater(token, bookId) {
  return request("/api/books/" + encodeURIComponent(bookId) + "/save", {
    method: "POST",
    token,
    body: {},
  });
}

export function removeSavedBook(token, bookId) {
  return request("/api/books/" + encodeURIComponent(bookId) + "/save", {
    method: "DELETE",
    token,
  });
}

export function getAdminUsers(token, { search = "", page = 1, limit = 8 } = {}) {
  const params = new URLSearchParams({
    search,
    page: String(page),
    limit: String(limit),
  });

  return request("/api/admin/users?" + params.toString(), { token });
}

export function setUserActiveStatus(token, userId, isActive) {
  return request("/api/admin/users/" + encodeURIComponent(userId) + "/status", {
    method: "PATCH",
    token,
    body: { isActive },
  });
}

export function submitBookReport(token, bookId, report) {
  return request("/api/books/" + encodeURIComponent(bookId) + "/reports", {
    method: "POST",
    token,
    body: report,
  });
}

export function getAdminReports(token, { status = "", page = 1, limit = 10 } = {}) {
  const params = new URLSearchParams({ status, page: String(page), limit: String(limit) });
  return request("/api/admin/reports?" + params.toString(), { token });
}

export function setAdminReportStatus(token, reportId, status) {
  return request("/api/admin/reports/" + encodeURIComponent(reportId) + "/status", {
    method: "PATCH",
    token,
    body: { status },
  });
}

export function getAdminListings(token, { status = "", search = "", page = 1, limit = 10 } = {}) {
  const params = new URLSearchParams({ status, search, page: String(page), limit: String(limit) });
  return request("/api/admin/listings?" + params.toString(), { token });
}

export function setAdminListingStatus(token, bookId, status) {
  return request("/api/admin/listings/" + encodeURIComponent(bookId) + "/status", {
    method: "PATCH",
    token,
    body: { status },
  });
}

export function loginUser(credentials) {
  return request("/api/users/login", { method: "POST", body: credentials });
}
export function registerUser(details) {
  return request("/api/users/register", { method: "POST", body: details });
}
export function verifyUserEmail(details) {
  return request("/api/users/verify-email", { method: "POST", body: details });
}
export function requestPasswordReset(details) {
  return request("/api/users/forgot-password", { method: "POST", body: details });
}
export function resetPassword(details) {
  return request("/api/users/reset-password", { method: "POST", body: details });
}
export function verifyPasswordResetCode(details) {
  return request("/api/users/verify-reset-code", { method: "POST", body: details });
}
export function getMyListings(token) {
  return request("/api/books/my-listings", { token });
}
export function createBook(token, details) {
  return request("/api/books", { method: "POST", token, body: details });
}
export function updateBook(token, id, details) {
  return request("/api/books/" + encodeURIComponent(id), {
    method: "PATCH",
    token,
    body: details,
  });
}
export function markBookAsSold(token, id) {
  return request("/api/books/" + encodeURIComponent(id) + "/sold", {
    method: "PATCH",
    token,
    body: {},
  });
}
export function deleteBook(token, id) {
  return request("/api/books/" + encodeURIComponent(id), {
    method: "DELETE",
    token,
  });
}

export async function uploadBookImages(token, files) {
  if (!API_URL) {
    throw new Error("NEXT_PUBLIC_API_URL is not configured.");
  }

  const uploadedImages = [];

  for (const file of files) {
    const formData = new FormData();
    formData.append("images", file);

    const response = await fetch(API_URL + "/api/books/images", {
      method: "POST",
      headers: {
        Accept: "application/json",
        Authorization: "Bearer " + token,
      },
      body: formData,
      cache: "no-store",
    });

    const data = await response.json().catch(() => {});

    if (!response.ok) {
      throw new Error(data.message || "Could not upload book images.");
    }

    uploadedImages.push(...data.images);
  }

  return { images: uploadedImages };
}

export function saveSession(token, user) {
  sessionStorage.setItem("bookhaven_token", token);
  sessionStorage.setItem("bookhaven_user", JSON.stringify(user));
  if (typeof window !== "undefined")
    window.dispatchEvent(new Event("bookhaven-session-change"));
}
export function clearSession() {
  sessionStorage.removeItem("bookhaven_token");
  sessionStorage.removeItem("bookhaven_user");
  if (typeof window !== "undefined")
    window.dispatchEvent(new Event("bookhaven-session-change"));
}
export function subscribeToSession(callback) {
  if (typeof window === "undefined") return () => {};
  window.addEventListener("bookhaven-session-change", callback);
  window.addEventListener("storage", callback);
  return () => {
    window.removeEventListener("bookhaven-session-change", callback);
    window.removeEventListener("storage", callback);
  };
}
export function getSessionTokenSnapshot() {
  return typeof window === "undefined"
    ? ""
    : sessionStorage.getItem("bookhaven_token") || "";
}
export function getSessionUserSnapshot() {
  return typeof window === "undefined"
    ? ""
    : sessionStorage.getItem("bookhaven_user") || "";
}
export function readSession() {
  if (typeof window === "undefined") return { token: "", user: null };
  const token = sessionStorage.getItem("bookhaven_token") || "";
  try {
    return {
      token,
      user: JSON.parse(sessionStorage.getItem("bookhaven_user") || "null"),
    };
  } catch {
    return { token, user: null };
  }
}

export function getBookSellerContact(token, id) {
  return request("/api/books/" + encodeURIComponent(id) + "/contact", {
    token,
  });
}
