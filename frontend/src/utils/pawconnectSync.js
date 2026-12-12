// src/utils/pawconnectSync.js
export const SYNC_KEYS = {
  ADOPTIONS: "pawconnect_shared_adoptions_v1",
  PAWDOCS: "pawconnect_shared_pawdocs_v1",
  CERTIFICATES: "pawconnect_shared_certificates_v1",
  APPOINTMENTS: "pawconnect_shared_appointments_v1",
  PRESCRIPTIONS: "pawconnect_shared_prescriptions_v1",
  VET_CERTIFICATES: "pawconnect_shared_vet_certs_v1",
  RESCUES: "pawconnect_shared_rescues_v1",
  NOTIFICATIONS: "pawconnect_shared_notifications_v1",
};

export function readSyncList(key, fallback = []) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : fallback;
  } catch {
    return fallback;
  }
}

export function writeSyncList(key, list) {
  try {
    localStorage.setItem(key, JSON.stringify(list));
    window.dispatchEvent(new Event("pawconnect-sync"));
  } catch {
    // Ignore storage quota errors
  }
}

/**
 * Push a cross-dashboard notification for a target role:
 * targetRole: "ADOPTER" | "SHELTER" | "VET" | "VOLUNTEER"
 */
export function pushCrossNotification({
  targetRole,
  title,
  detail,
  tab = "overview",
  category = "Update",
}) {
  const existing = readSyncList(SYNC_KEYS.NOTIFICATIONS, []);
  const entry = {
    id: `notif-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    targetRole: String(targetRole || "").toUpperCase(),
    title,
    detail,
    tab,
    category,
    createdAt: new Date().toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    }),
    read: false,
  };
  writeSyncList(SYNC_KEYS.NOTIFICATIONS, [entry, ...existing]);
  return entry;
}

export function getNotificationsForRole(role) {
  const target = String(role || "").toUpperCase();
  return readSyncList(SYNC_KEYS.NOTIFICATIONS, []).filter(
    (n) => n.targetRole === target
  );
}

export function markRoleNotificationsRead(role, singleId = null) {
  const target = String(role || "").toUpperCase();
  const list = readSyncList(SYNC_KEYS.NOTIFICATIONS, []);
  const updated = list.map((n) => {
    if (n.targetRole !== target) return n;
    if (singleId && n.id !== singleId) return n;
    return { ...n, read: true };
  });
  writeSyncList(SYNC_KEYS.NOTIFICATIONS, updated);
}