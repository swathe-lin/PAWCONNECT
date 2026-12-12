import React, { useState } from "react";
import LandingPage from "./pages/LandingPage";
import BrowsePetsPage from "./pages/BrowsePetsPage";
import AuthPage from "./pages/AuthPage";
import AdopterDashboard from "./dashboards/adopter/AdopterDashboard";
import ShelterDashboard from "./dashboards/shelter/ShelterDashboard";
import VolunteerDashboard from "./dashboards/volunteer/VolunteerDashboard";
import VeterinarianDashboard from "./dashboards/veterinarian/VeterinarianDashboard";

const ROLE_REGISTRY_KEY = "pawconnect_role_registry_v1";
const TAB_USER_KEY = "pawconnect_tab_user_v1";
const TAB_TOKEN_KEY = "pawconnect_tab_token_v1";

function normalizeRole(rawRole) {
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

function getRegisteredRole(email) {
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

function saveRegisteredRole(email, role) {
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

function getQueryRoleOverride() {
  try {
    const params = new URLSearchParams(window.location.search);
    return normalizeRole(params.get("role") || params.get("asRole") || "");
  } catch {
    return "";
  }
}

function resolveUserWithRole(rawUser) {
  if (!rawUser || typeof rawUser !== "object") return null;
  const email = rawUser.email || "";
  const explicitRole = normalizeRole(
    rawUser.selectedRole || rawUser.requestedRole || ""
  );
  const incomingRole = normalizeRole(
    rawUser.role || rawUser.userRole || rawUser.roles?.[0]
  );
  const savedRole = getRegisteredRole(email);

  let finalRole =
    explicitRole ||
    (savedRole &&
    (!incomingRole ||
      (incomingRole === "ADOPTER" && savedRole !== "ADOPTER"))
      ? savedRole
      : incomingRole || "ADOPTER");

  if (email && finalRole) {
    saveRegisteredRole(email, finalRole);
  }

  return {
    ...rawUser,
    role: finalRole,
  };
}

function readStoredUser() {
  try {
    const queryRole = getQueryRoleOverride();
    const tabRaw = sessionStorage.getItem(TAB_USER_KEY);
    if (tabRaw) {
      const parsedTab = resolveUserWithRole(JSON.parse(tabRaw));
      if (parsedTab) {
        return queryRole ? { ...parsedTab, role: queryRole } : parsedTab;
      }
    }

    // If URL has ?role=SHELTER (or VET/VOLUNTEER/ADOPTER), boot this tab into that role immediately
    if (queryRole) {
      const demoNames = {
        ADOPTER: "Anurag",
        SHELTER: "Jennie",
        VET: "Dr. Meera Krishnan",
        VOLUNTEER: "Karthik",
      };
      const demoUser = {
        fullName: demoNames[queryRole] || queryRole,
        name: demoNames[queryRole] || queryRole,
        email: `${queryRole.toLowerCase()}@pawconnect.demo`,
        role: queryRole,
      };
      sessionStorage.setItem(TAB_USER_KEY, JSON.stringify(demoUser));
      return demoUser;
    }

    const raw = localStorage.getItem("pawconnect_user");
    if (!raw) return null;
    const resolved = resolveUserWithRole(JSON.parse(raw));
    if (resolved) {
      sessionStorage.setItem(TAB_USER_KEY, JSON.stringify(resolved));
    }
    return resolved;
  } catch {
    return null;
  }
}

function renderRoleDashboard(user, onLogout) {
  const role = normalizeRole(user?.role || "ADOPTER");

  switch (role) {
    case "SHELTER":
      return <ShelterDashboard user={user} onLogout={onLogout} />;
    case "VOLUNTEER":
      return <VolunteerDashboard user={user} onLogout={onLogout} />;
    case "VET":
      return <VeterinarianDashboard user={user} onLogout={onLogout} />;
    case "ADOPTER":
    default:
      return <AdopterDashboard user={user} onLogout={onLogout} />;
  }
}

export default function App() {
  const [user, setUser] = useState(() => readStoredUser());
  const [view, setView] = useState("landing"); // "landing" | "browse-pets" | "auth"
  const [authMode, setAuthMode] = useState("login"); // "login" | "register"

  const handleAuthSuccess = (authenticatedUser) => {
    const normalized = resolveUserWithRole(authenticatedUser);
    if (normalized) {
      sessionStorage.setItem(TAB_USER_KEY, JSON.stringify(normalized));
      localStorage.setItem("pawconnect_user", JSON.stringify(normalized));
    }
    setUser(normalized);
  };

  const handleLogout = () => {
    sessionStorage.removeItem(TAB_TOKEN_KEY);
    sessionStorage.removeItem(TAB_USER_KEY);
    localStorage.removeItem("pawconnect_token");
    localStorage.removeItem("pawconnect_user");
    if (window.location.search) {
      window.history.replaceState({}, "", window.location.pathname);
    }
    setUser(null);
    setAuthMode("login");
    setView("landing");
  };

  const openAuth = (mode = "login") => {
    setAuthMode(mode === "register" ? "register" : "login");
    setView("auth");
  };

  if (user) {
    return renderRoleDashboard(user, handleLogout);
  }

  if (view === "browse-pets") {
    return (
      <BrowsePetsPage
        onBackHome={() => setView("landing")}
        onNavigateLogin={() => openAuth("login")}
        onNavigateRegister={() => openAuth("register")}
        onApplyPet={() => openAuth("login")}
      />
    );
  }

  if (view === "auth") {
    return (
      <AuthPage
        initialMode={authMode}
        onBackHome={() => setView("landing")}
        onAuthSuccess={handleAuthSuccess}
      />
    );
  }

  return (
    <LandingPage
      onNavigateLogin={() => openAuth("login")}
      onNavigateRegister={() => openAuth("register")}
      onNavigateBrowsePets={() => setView("browse-pets")}
    />
  );
}