
const API_BASE_URL =
  import.meta.env.VITE_API_URL || "http://localhost:5000/api";

export function getAvatarUrl(avatar) {
  if (!avatar) return "";
  if (
    avatar.startsWith("http://") ||
    avatar.startsWith("https://") ||
    avatar.startsWith("blob:") ||
    avatar.startsWith("data:")
  ) {
    return avatar;
  }
  const base = API_BASE_URL.replace(/\/api\/?$/, "");
  return `${base}${avatar.startsWith("/") ? "" : "/"}${avatar}`;
}

export async function apiRequest(endpoint, options = {}) {
  const token = localStorage.getItem("fixora_token");
  const isFormData = options.body instanceof FormData;

  const headers = {
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...options.headers,
  };

  if (!isFormData && !headers["Content-Type"]) {
    headers["Content-Type"] = "application/json";
  }

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers,
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.message || "Something went wrong.");
  }

  return data;
}

export const authAPI = {
  login: (details) =>
    apiRequest("/auth/login", {
      method: "POST",
      body: JSON.stringify(details),
    }),

  register: (details) => {
    if (details instanceof FormData) {
      return apiRequest("/auth/register", {
        method: "POST",
        body: details,
      });
    }
    return apiRequest("/auth/register", {
      method: "POST",
      body: JSON.stringify(details),
    });
  },

  uploadAvatar: (file) => {
    const formData = new FormData();
    formData.append("avatar", file);
    return apiRequest("/auth/avatar", {
      method: "POST",
      body: formData,
    });
  },

  me: () => apiRequest("/auth/me"),

  updateProfile: (details) =>
    apiRequest("/auth/me", {
      method: "PATCH",
      body: JSON.stringify(details),
    }),
};

export const serviceAPI = {
  getAll: () => apiRequest("/services"),
  getOne: (id) => apiRequest(`/services/${id}`),
};

export const providerAPI = {
  getAll: () => apiRequest("/providers"),
  getOne: (id) => apiRequest(`/providers/${id}`),
  getDashboard: () => apiRequest("/providers/dashboard"),
  getServices: () => apiRequest("/providers/services"),
  getReviews: () => apiRequest("/provider/reviews"),
  addService: (serviceId) =>
    apiRequest(`/providers/services/${serviceId}`, {
      method: "POST",
    }),
  removeService: (serviceId) =>
    apiRequest(`/providers/services/${serviceId}`, {
      method: "DELETE",
    }),
};

export const bookingAPI = {
  create: (details) =>
    apiRequest("/bookings", {
      method: "POST",
      body: JSON.stringify(details),
    }),

  getMine: () => apiRequest("/bookings/my"),
  getOne: (id) => apiRequest(`/bookings/${id}`),

  updateStatus: (id, status) =>
    apiRequest(`/bookings/${id}/status`, {
      method: "PATCH",
      body: JSON.stringify({ status }),
    }),

  confirmCash: (id) =>
    apiRequest(`/bookings/${id}/confirm-payment`, {
      method: "PATCH",
    }),
};

export const reviewAPI = {
  create: (reviewData) =>
    apiRequest("/reviews", {
      method: "POST",
      body: JSON.stringify(reviewData),
    }),
  getByBooking: (bookingId) => apiRequest(`/reviews/booking/${bookingId}`),
  getAll: () => apiRequest("/reviews"),
  getProviderReviews: () => apiRequest("/reviews/provider"),
};

export const adminAPI = {
  getDashboard: () => apiRequest("/admin/dashboard"),
  getUsers: (role) => apiRequest(`/admin/users${role ? `?role=${role}` : ""}`),
  getCustomers: () => apiRequest("/admin/customers"),
  getBookings: () => apiRequest("/admin/bookings"),
  updateBookingStatus: (id, status) =>
    apiRequest(`/admin/bookings/${id}/status`, {
      method: "PATCH",
      body: JSON.stringify({ status }),
    }),
  getPayments: () => apiRequest("/admin/payments"),
  confirmPayment: (bookingId) =>
    apiRequest(`/bookings/${bookingId}/confirm-payment`, {
      method: "PATCH",
    }),
  getProviders: (status) =>
    apiRequest(
      `/admin/providers${status && status !== "All" ? `?status=${status.toLowerCase()}` : ""}`
    ),
  approveProvider: (id) =>
    apiRequest(`/admin/providers/${id}/approve`, {
      method: "PATCH",
    }),
  rejectProvider: (id, rejectionReason) =>
    apiRequest(`/admin/providers/${id}/reject`, {
      method: "PATCH",
      body: JSON.stringify({ rejectionReason }),
    }),
  setUserActive: (id, isActive) =>
    apiRequest(`/admin/users/${id}/active`, {
      method: "PATCH",
      body: JSON.stringify({ isActive }),
    }),
  getReviews: () => apiRequest("/admin/reviews"),
  deleteReview: (id) =>
    apiRequest(`/admin/reviews/${id}`, {
      method: "DELETE",
    }),
  getServices: (params) => {
    const query = params
      ? `?${new URLSearchParams(
          Object.entries(params).filter(([_, v]) => v !== undefined && v !== "")
        ).toString()}`
      : "";
    return apiRequest(`/admin/services${query}`);
  },
  createService: (serviceData) =>
    apiRequest("/services", {
      method: "POST",
      body: JSON.stringify(serviceData),
    }),
  updateService: (id, serviceData) =>
    apiRequest(`/services/${id}`, {
      method: "PATCH",
      body: JSON.stringify(serviceData),
    }),
  setServiceActive: (id, isActive) =>
    apiRequest(`/services/${id}`, {
      method: "PATCH",
      body: JSON.stringify({ isActive }),
    }),
};
