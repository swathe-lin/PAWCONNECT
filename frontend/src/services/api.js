import axios from "axios";

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:8081";

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

api.interceptors.request.use(
  (config) => {
    const token =
      localStorage.getItem("pawconnect_token") || localStorage.getItem("token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem("pawconnect_token");
      localStorage.removeItem("token");
      localStorage.removeItem("pawconnect_user");
      if (
        window.location.pathname !== "/login" &&
        window.location.pathname !== "/register"
      ) {
        window.location.assign("/login");
      }
    }
    return Promise.reject(error);
  }
);

export function getApiErrorMessage(error, fallback = "Unable to complete request.") {
  return (
    error?.response?.data?.message ||
    error?.response?.data?.error ||
    (typeof error?.response?.data === "string" ? error.response.data : null) ||
    error?.message ||
    fallback
  );
}

export const authAPI = {
  login: (payload) => api.post("/api/auth/login", payload),
  register: (payload) => api.post("/api/auth/register", payload),
};

export const petsAPI = {
  list: (params) => api.get("/api/pets", { params }),
  getById: (id) => api.get(`/api/pets/${id}`),
  create: (payload) => api.post("/api/pets", payload),
  update: (id, payload) => api.patch(`/api/pets/${id}`, payload),
};

export const adoptionsAPI = {
  list: (params) => api.get("/api/adoptions", { params }),
  create: (payload) => api.post("/api/adoptions", payload),
  updateStatus: (id, payload) => api.patch(`/api/adoptions/${id}`, payload),
};

export const docsAPI = {
  list: (params) => api.get("/api/docs", { params }),
  upload: (formData) =>
    api.post("/api/docs", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    }),
  updateStatus: (id, payload) => api.patch(`/api/docs/${id}/status`, payload),
};

export const certificatesAPI = {
  list: (params) => api.get("/api/certificates", { params }),
  getById: (id) => api.get(`/api/certificates/${id}`),
  create: (payload) => api.post("/api/certificates", payload),
};

export const rescuesAPI = {
  list: (params) => api.get("/api/rescues", { params }),
  create: (payload) => api.post("/api/rescues", payload),
  update: (id, payload) => api.patch(`/api/rescues/${id}`, payload),
  assign: (id, payload) => api.patch(`/api/rescues/${id}/assign`, payload),
};

export const donationsAPI = {
  list: (params) => api.get("/api/donations", { params }),
  create: (payload) => api.post("/api/donations", payload),
};

export const inventoryAPI = {
  list: (params) => api.get("/api/inventory", { params }),
  create: (payload) => api.post("/api/inventory", payload),
  update: (id, payload) => api.patch(`/api/inventory/${id}`, payload),
};

export default api;