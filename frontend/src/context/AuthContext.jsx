import { createContext, useContext, useState } from "react";
import api from "../services/api";

const AuthContext = createContext(null);

const USER_KEY = "pawconnect_user";
const TOKEN_KEY = "pawconnect_token";
const TAB_USER_KEY = "pawconnect_tab_user_v1";
const TAB_TOKEN_KEY = "pawconnect_tab_token_v1";
const ROLE_REGISTRY_KEY = "pawconnect_role_registry_v1";

const ROLE_ROUTES = {
  ADOPTER: "/adopter/dashboard",
  SHELTER: "/shelter/dashboard",
  VOLUNTEER: "/volunteer/dashboard",
  VET: "/vet/dashboard",
  VETERINARIAN: "/vet/dashboard",
  ADMIN: "/admin/dashboard",
};

export function normalizeRole(rawRole) {
  if (!rawRole) return "";
  const cleaned = String(rawRole)
    .replace(/^ROLE_/i, "")
    .trim()
    .toUpperCase();
  if (cleaned === "VETERINARIAN" || cleaned === "VET") return "VET";
  if (cleaned === "NGO" || cleaned === "ADMIN" || cleaned === "SHELTER")
    return "SHELTER";
  if (cleaned === "RESCUER" || cleaned === "VOLUNTEER") return "VOLUNTEER";
  if (cleaned === "OWNER" || cleaned === "USER" || cleaned === "ADOPTER")
    return "ADOPTER";
  return cleaned;
}

export function saveRegisteredRole(email, role) {
  const cleanEmail = String(email || "").trim().toLowerCase();
  const cleanRole = normalizeRole(role);
  if (!cleanEmail || !cleanRole) return;
  try {
    const raw = localStorage.getItem(ROLE_REGISTRY_KEY);
    const registry = raw ? JSON.parse(raw) : {};
    registry[cleanEmail] = cleanRole;
    localStorage.setItem(ROLE_REGISTRY_KEY, JSON.stringify(registry));
  } catch {
    // Ignore storage errors
  }
}

export function getRegisteredRole(email) {
  const cleanEmail = String(email || "").trim().toLowerCase();
  if (!cleanEmail) return "";
  try {
    const raw = localStorage.getItem(ROLE_REGISTRY_KEY);
    const registry = raw ? JSON.parse(raw) : {};
    return normalizeRole(registry[cleanEmail]);
  } catch {
    return "";
  }
}

export function getDashboardPath(role) {
  if (!role) return "/login";
  const normalized = normalizeRole(role);
  return ROLE_ROUTES[normalized] || "/adopter/dashboard";
}

function getQueryRoleOverride() {
  try {
    const params = new URLSearchParams(window.location.search);
    return normalizeRole(params.get("role") || params.get("asRole") || "");
  } catch {
    return "";
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const saved =
        sessionStorage.getItem(TAB_USER_KEY) || localStorage.getItem(USER_KEY);
      if (!saved) return null;
      const parsed = JSON.parse(saved);
      const savedRegistryRole = getRegisteredRole(parsed?.email);
      const queryRole = getQueryRoleOverride();
      const resolvedRole =
        queryRole ||
        (savedRegistryRole &&
        (!parsed?.role ||
          (normalizeRole(parsed.role) === "ADOPTER" &&
            savedRegistryRole !== "ADOPTER"))
          ? savedRegistryRole
          : normalizeRole(parsed?.role) || "ADOPTER");
      return { ...parsed, role: resolvedRole };
    } catch {
      return null;
    }
  });

  const [token, setToken] = useState(
    () =>
      sessionStorage.getItem(TAB_TOKEN_KEY) ||
      localStorage.getItem(TOKEN_KEY) ||
      ""
  );

  const saveSession = (payload, fallbackInfo = {}) => {
    const extractedToken =
      payload?.token ||
      payload?.accessToken ||
      payload?.jwt ||
      payload?.data?.token ||
      "";
    const extractedUser = payload?.user || payload?.data?.user || payload || {};

    const email =
      extractedUser?.email || payload?.email || fallbackInfo.email || "";

    const rawBackendRole =
      extractedUser?.role ||
      extractedUser?.userRole ||
      extractedUser?.roles?.[0] ||
      extractedUser?.authorities?.[0]?.authority ||
      payload?.role ||
      "";

    const backendRole = normalizeRole(rawBackendRole);
    const explicitRole = normalizeRole(fallbackInfo.role);
    const registryRole = getRegisteredRole(email);

    let finalRole = explicitRole || registryRole || backendRole || "ADOPTER";
    if (
      !explicitRole &&
      registryRole &&
      (!backendRole ||
        (backendRole === "ADOPTER" && registryRole !== "ADOPTER"))
    ) {
      finalRole = registryRole;
    }

    const fullName =
      extractedUser?.fullName ||
      extractedUser?.name ||
      payload?.fullName ||
      fallbackInfo.fullName ||
      (email ? email.split("@")[0] : "Member");

    const normalizedUser = {
      ...extractedUser,
      email,
      fullName,
      name: fullName,
      role: finalRole,
    };

    if (email && finalRole) {
      saveRegisteredRole(email, finalRole);
    }

    if (extractedToken) {
      sessionStorage.setItem(TAB_TOKEN_KEY, extractedToken);
      localStorage.setItem(TOKEN_KEY, extractedToken);
      setToken(extractedToken);
    }
    sessionStorage.setItem(TAB_USER_KEY, JSON.stringify(normalizedUser));
    localStorage.setItem(USER_KEY, JSON.stringify(normalizedUser));
    setUser(normalizedUser);
    return normalizedUser;
  };

  const login = async (credentials) => {
    const res = await api.post("/api/auth/login", credentials);
    return saveSession(res.data, {
      email: credentials?.email,
      role: credentials?.role,
    });
  };

  const register = async (data) => {
    const chosenRole = normalizeRole(data?.role || "ADOPTER");
    saveRegisteredRole(data?.email, chosenRole);
    const res = await api.post("/api/auth/register", {
      ...data,
      role: chosenRole,
    });
    return saveSession(res.data, {
      email: data?.email,
      fullName: data?.fullName || data?.name,
      role: chosenRole,
    });
  };

  const logout = () => {
    sessionStorage.removeItem(TAB_TOKEN_KEY);
    sessionStorage.removeItem(TAB_USER_KEY);
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    setToken("");
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isAuthenticated: Boolean(token || user),
        login,
        register,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}