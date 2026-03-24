const API_BASE = import.meta.env.VITE_API_BASE_URL || "";

function getStoredAuth() {
  try {
    return JSON.parse(localStorage.getItem("techfestAuth") || "null");
  } catch {
    return null;
  }
}

function getAuthToken() {
  return getStoredAuth()?.token || "";
}

async function request(path, options = {}) {
  const useAuth = options.useAuth === true;
  const isFormData = typeof FormData !== "undefined" && options.body instanceof FormData;
  const headers = { ...(options.headers || {}) };
  if (!isFormData) headers["Content-Type"] = "application/json";

  if (useAuth) {
    const token = getAuthToken();
    if (token) headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers
  });

  if (!response.ok) {
    let message = "Request failed.";
    try {
      const payload = await response.json();
      if (payload?.error) message = payload.error;
    } catch {
      // no-op
    }
    throw new Error(message);
  }

  return response.json();
}

export function fetchEvents() {
  return request("/api/events");
}

export function fetchEvent(eventId) {
  return request(`/api/events/${eventId}`);
}

export function fetchRegistrations() {
  return request("/api/registrations");
}

export function createRegistration(payload) {
  return request("/api/registrations", {
    method: "POST",
    body: JSON.stringify(payload)
  });
}

export function submitContactMessage(payload) {
  return request("/api/contact", {
    method: "POST",
    body: JSON.stringify(payload)
  });
}

export function login(payload) {
  return request("/api/auth/login", {
    method: "POST",
    body: JSON.stringify(payload)
  });
}

export function registerCoordinator(payload) {
  return request("/api/auth/register-coordinator", {
    method: "POST",
    body: payload instanceof FormData ? payload : JSON.stringify(payload)
  });
}

export function fetchMe() {
  return request("/api/auth/me", { useAuth: true });
}

export function fetchAdminCoordinators() {
  return request("/api/admin/coordinators", { useAuth: true });
}

export function fetchAdminCoordinatorDetail(id) {
  return request(`/api/admin/coordinators/${id}`, { useAuth: true });
}

export function deleteCoordinator(id) {
  return request(`/api/admin/coordinators/${id}`, {
    method: "DELETE",
    useAuth: true
  });
}

export function updateAdminEventStatus(eventMongoId, status) {
  return request(`/api/admin/events/${eventMongoId}/status`, {
    method: "PATCH",
    body: JSON.stringify({ status }),
    useAuth: true
  });
}

export function fetchAdminUnreadMessageCount() {
  return request("/api/admin/messages/unread-count", { useAuth: true });
}

export function fetchAdminMessages() {
  return request("/api/admin/messages", { useAuth: true });
}

export function markAdminMessageRead(id) {
  return request(`/api/admin/messages/${id}/read`, {
    method: "PATCH",
    useAuth: true
  });
}

export function fetchCoordinatorMe() {
  return request("/api/coordinator/me", { useAuth: true });
}

export function updateCoordinatorProfile(payload) {
  return request("/api/coordinator/me", {
    method: "PUT",
    body: payload instanceof FormData ? payload : JSON.stringify(payload),
    useAuth: true
  });
}

export function fetchCoordinatorParticipants() {
  return request("/api/coordinator/participants", { useAuth: true });
}

export function addCoordinatorEvent(payload) {
  return request("/api/coordinator/events", {
    method: "POST",
    body: payload instanceof FormData ? payload : JSON.stringify(payload),
    useAuth: true
  });
}

export { getStoredAuth };
