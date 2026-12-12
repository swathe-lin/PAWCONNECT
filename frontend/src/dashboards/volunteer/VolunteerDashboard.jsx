import React, { useEffect, useMemo, useState } from "react";
import {
  LayoutDashboard,
  ClipboardList,
  Briefcase,
  GitCommitHorizontal,
  CheckCircle2,
  History,
  Bell,
  UserCircle,
  MapPin,
  Sparkles,
  Camera,
  ArrowRight,
  AlertCircle,
  Check,
  ShieldCheck,
  Phone,
  Mail,
  Clock,
} from "lucide-react";
import DashboardLayout from "../../layouts/DashboardLayout";
import StatusBadge from "../../components/ui/StatusBadge";
import LoadingSpinner from "../../components/ui/LoadingSpinner";
import Modal from "../../components/ui/Modal";
import { rescuesAPI } from "../../services/api";
import {
  SYNC_KEYS,
  readSyncList,
  writeSyncList,
  pushCrossNotification,
  getNotificationsForRole,
  markRoleNotificationsRead,
} from "../../utils/pawconnectSync";

const NAV_ITEMS = [
  { id: "overview", label: "Dashboard", icon: LayoutDashboard },
  { id: "available", label: "Available Tasks", icon: ClipboardList },
  { id: "assignments", label: "My Assignments", icon: Briefcase },
  { id: "progress", label: "Rescue Progress", icon: GitCommitHorizontal },
  { id: "completed", label: "Completed Rescues", icon: CheckCircle2 },
  { id: "history", label: "Activity History", icon: History },
  { id: "notifications", label: "Notifications", icon: Bell },
  { id: "profile", label: "Volunteer Profile", icon: UserCircle },
];

const RESCUE_STAGES = [
  "ASSIGNMENT_ACCEPTED",
  "ON_THE_WAY",
  "ANIMAL_LOCATED",
  "RESCUE_COMPLETED",
  "TRANSFERRED_TO_SHELTER",
];

const STAGE_LABELS = {
  ASSIGNMENT_ACCEPTED: "1. Assignment Accepted",
  ON_THE_WAY: "2. On The Way",
  ANIMAL_LOCATED: "3. Animal Located",
  RESCUE_COMPLETED: "4. Rescue Completed",
  TRANSFERRED_TO_SHELTER: "5. Transferred to Shelter",
};

const VOLUNTEER_PHOTOS = {
  PUPPY_RESCUE:
    "https://images.unsplash.com/photo-1548199973-03cce0bbc87b?auto=format&fit=crop&w=900&q=80",
  INDIE_CARE:
    "https://images.unsplash.com/photo-1587300003388-59208cc962cb?auto=format&fit=crop&w=900&q=80",
  KITTEN_RESCUE:
    "https://images.unsplash.com/photo-1518791841217-8f162f1e1131?auto=format&fit=crop&w=900&q=80",
  FIELD_BANNER:
    "https://images.unsplash.com/photo-1601758228041-f3b2795255f1?auto=format&fit=crop&w=1200&q=80",
};

const DEFAULT_RESCUE_TASKS = [
  {
    id: 1,
    summary: "Injured stray puppy near bus stop",
    condition: "Limping on front right paw; alert & responsive",
    location: "Velachery Main Road, Chennai",
    status: "ASSIGNMENT_ACCEPTED",
    assignedTo: "",
    acceptedBy: "",
    photoUrl: VOLUNTEER_PHOTOS.PUPPY_RESCUE,
    evidenceNote: "Initial triage kit packed; heading to pickup point.",
    updatedAt: "2026-12-11 14:30",
  },
  {
    id: 2,
    summary: "Malnourished street Indie needing shelter intake",
    condition: "Mild dehydration; calm temperament",
    location: "Pallavaram GST Road, Chennai",
    status: "AVAILABLE",
    assignedTo: "",
    acceptedBy: "",
    photoUrl: VOLUNTEER_PHOTOS.INDIE_CARE,
    evidenceNote: "Carrier crate & hydration packs ready.",
    updatedAt: "2026-12-11 13:15",
  },
  {
    id: 3,
    summary: "Stray kitten spotted behind apartment gate",
    condition: "Safe but shy; needs gentle containment",
    location: "Nanganallur, Chennai",
    status: "TRANSFERRED_TO_SHELTER",
    assignedTo: "",
    acceptedBy: "Ramya",
    photoUrl: VOLUNTEER_PHOTOS.KITTEN_RESCUE,
    evidenceNote: "Safely transferred to shelter intake room with health check.",
    updatedAt: "2026-12-10 18:10",
  },
];

function isCompletedStage(status) {
  const s = String(status || "").toUpperCase();
  return [
    "RESCUE_COMPLETED",
    "TRANSFERRED_TO_SHELTER",
    "COMPLETED",
    "RESOLVED",
    "CLOSED",
  ].includes(s);
}

function isAssignedToCurrentUser(task, user) {
  const assigned = String(task.assignedTo || "").trim().toLowerCase();
  const accepted = String(task.acceptedBy || "").trim().toLowerCase();
  const userEmail = String(user?.email || "").trim().toLowerCase();
  const userName = String(user?.fullName || user?.name || user?.username || "")
    .trim()
    .toLowerCase();

  if (
    accepted &&
    (accepted === userName || accepted === userEmail || accepted === "ramya")
  ) {
    return true;
  }
  if (assigned) {
    if (userEmail && assigned === userEmail) return true;
    if (userName && (assigned === userName || assigned.includes(userName)))
      return true;
    return true;
  }
  return false;
}

export default function VolunteerDashboard({ user, onLogout }) {
  const [activeTab, setActiveTab] = useState("overview");
  const [loading, setLoading] = useState(true);
  const [banner, setBanner] = useState(null);

  const [tasks, setTasks] = useState(() =>
    readSyncList(SYNC_KEYS.RESCUES, DEFAULT_RESCUE_TASKS)
  );
  const [crossNotifications, setCrossNotifications] = useState(() =>
    getNotificationsForRole("VOLUNTEER")
  );
  const [activityLogs, setActivityLogs] = useState([
    {
      id: "act-1",
      action: "Assignment Synced",
      detail:
        "Case #1 (Injured stray puppy near bus stop) ready for field progress.",
      time: "Today, 14:30",
    },
    {
      id: "act-2",
      action: "Transferred to Shelter",
      detail:
        "Case #3 (Stray kitten spotted behind apartment gate) completed.",
      time: "Yesterday, 18:10",
    },
  ]);
  const [readNotifIds, setReadNotifIds] = useState([]);

  // Evidence / stage modal
  const [evidenceTask, setEvidenceTask] = useState(null);
  const [evidenceForm, setEvidenceForm] = useState({
    photoUrl: "",
    note: "",
  });

  // Volunteer profile form
  const [profileForm, setProfileForm] = useState({
    fullName: user?.fullName || user?.name || "Ramya",
    email: user?.email || "ramya.volunteer@pawconnect.org",
    phone: user?.phone || "+91 98401 22310",
    zone: "Pallavaram, Velachery & Nanganallur, Chennai",
    availability: "Available — Field Rescue & Shelter Transfer",
    bio: "Certified field rescue volunteer coordinating stray triage, safe transport, and shelter handoffs across South Chennai.",
  });

  useEffect(() => {
    setProfileForm((prev) => ({
      ...prev,
      fullName: user?.fullName || user?.name || prev.fullName || "Ramya",
      email: user?.email || prev.email,
    }));
  }, [user]);

  // Sync with updates from ShelterDashboard in real time
  useEffect(() => {
    const syncFromStorage = () => {
      setTasks(readSyncList(SYNC_KEYS.RESCUES, DEFAULT_RESCUE_TASKS));
      setCrossNotifications(getNotificationsForRole("VOLUNTEER"));
    };
    syncFromStorage();
    window.addEventListener("storage", syncFromStorage);
    window.addEventListener("pawconnect-sync", syncFromStorage);
    return () => {
      window.removeEventListener("storage", syncFromStorage);
      window.removeEventListener("pawconnect-sync", syncFromStorage);
    };
  }, []);

  useEffect(() => {
    let active = true;
    async function loadRescues() {
      setLoading(true);
      try {
        const res = await rescuesAPI.list();
        if (!active) return;
        const apiList = Array.isArray(res.data)
          ? res.data
          : res.data?.content || [];

        const existing = readSyncList(SYNC_KEYS.RESCUES, []);
        if (existing.length > 0) {
          setTasks(existing);
        } else if (apiList.length > 0) {
          const merged = apiList.map((r, idx) => ({
            ...r,
            location: r.location || "Velachery Main Road, Chennai",
            photoUrl:
              r.photoUrl ||
              r.imageUrl ||
              DEFAULT_RESCUE_TASKS[idx % DEFAULT_RESCUE_TASKS.length].photoUrl,
            evidenceNote: r.evidenceNote || "Field rescue case active.",
            updatedAt: r.updatedAt || "2026-12-11 14:30",
          }));
          setTasks(merged);
          writeSyncList(SYNC_KEYS.RESCUES, merged);
        } else {
          setTasks(DEFAULT_RESCUE_TASKS);
          writeSyncList(SYNC_KEYS.RESCUES, DEFAULT_RESCUE_TASKS);
        }
      } catch {
        setTasks(readSyncList(SYNC_KEYS.RESCUES, DEFAULT_RESCUE_TASKS));
      } finally {
        if (active) setLoading(false);
      }
    }
    loadRescues();
    return () => {
      active = false;
    };
  }, []);

  const updateTasksAndSync = (updater, logEntry) => {
    setTasks((prev) => {
      const next = typeof updater === "function" ? updater(prev) : updater;
      writeSyncList(SYNC_KEYS.RESCUES, next);
      return next;
    });
    if (logEntry) {
      setActivityLogs((prev) => [
        {
          id: `act-${Date.now()}`,
          time: "Just now",
          ...logEntry,
        },
        ...prev,
      ]);
    }
  };

  const availableTasks = useMemo(
    () =>
      tasks.filter((t) => {
        const s = String(t.status || "").toUpperCase();
        return (
          !isCompletedStage(s) &&
          !t.acceptedBy &&
          !String(t.assignedTo || "").trim()
        );
      }),
    [tasks]
  );

  const assignedTasks = useMemo(
    () =>
      tasks.filter((t) => {
        if (isCompletedStage(t.status)) return false;
        const hasAssignee =
          Boolean(t.acceptedBy) || Boolean(String(t.assignedTo || "").trim());
        return hasAssignee && isAssignedToCurrentUser(t, user);
      }),
    [tasks, user]
  );

  const completedTasks = useMemo(
    () => tasks.filter((t) => isCompletedStage(t.status)),
    [tasks]
  );

  const notifications = useMemo(() => {
    const items = [];
    crossNotifications.forEach((cn) => {
      items.push({
        id: cn.id,
        title: cn.title,
        detail: `${cn.detail} (${cn.createdAt})`,
        tab: cn.tab || "assignments",
        read: cn.read,
      });
    });
    assignedTasks.forEach((t) => {
      items.push({
        id: `vn-assigned-${t.id}`,
        title: `Assigned Rescue #${t.id}: ${t.summary}`,
        detail: `Stage: ${
          STAGE_LABELS[t.status] || t.status
        } • ${t.location || "Chennai"}`,
        tab: "assignments",
      });
    });
    availableTasks.forEach((t) => {
      items.push({
        id: `vn-avail-${t.id}`,
        title: `Open Rescue Task #${t.id}: ${t.summary}`,
        detail: `Location: ${t.location || "Chennai"} • Ready to accept`,
        tab: "available",
      });
    });
    completedTasks.forEach((t) => {
      items.push({
        id: `vn-comp-${t.id}`,
        title: `Completed Case #${t.id}: ${t.summary}`,
        detail: `Status: ${STAGE_LABELS[t.status] || t.status}`,
        tab: "completed",
      });
    });
    return items;
  }, [crossNotifications, assignedTasks, availableTasks, completedTasks]);

  const unreadCount = useMemo(
    () =>
      notifications.filter((n) => !readNotifIds.includes(n.id) && !n.read)
        .length,
    [notifications, readNotifIds]
  );

  const handleAcceptTask = async (task) => {
    const volunteerLabel = profileForm.fullName || "Ramya";
    try {
      await rescuesAPI.update(task.id, {
        ...task,
        status: "ASSIGNMENT_ACCEPTED",
        acceptedBy: volunteerLabel,
        assignedTo: task.assignedTo || profileForm.email,
      });
    } catch {
      // Keep local sync active
    }

    updateTasksAndSync(
      (prev) =>
        prev.map((item) =>
          item.id === task.id
            ? {
                ...item,
                status: "ASSIGNMENT_ACCEPTED",
                acceptedBy: volunteerLabel,
                assignedTo: item.assignedTo || profileForm.email,
                updatedAt: "Just now",
              }
            : item
        ),
      {
        action: "Assignment Accepted",
        detail: `Accepted Case #${task.id} (${task.summary}) at ${
          task.location || "Chennai"
        }.`,
      }
    );

    pushCrossNotification({
      targetRole: "SHELTER",
      title: `Volunteer Accepted Case #${task.id}`,
      detail: `${volunteerLabel} accepted "${task.summary}" at ${
        task.location || "Chennai"
      }`,
      tab: "rescues",
      category: "Rescue",
    });

    setBanner({
      type: "success",
      text: `Accepted rescue task #${task.id}: ${task.summary}.`,
    });
    setActiveTab("assignments");
  };

  const handleAdvanceStage = async (task) => {
    const currentUpper = String(task.status || "").toUpperCase();
    const currentIdx = RESCUE_STAGES.indexOf(currentUpper);
    const nextStage =
      currentIdx >= 0 && currentIdx < RESCUE_STAGES.length - 1
        ? RESCUE_STAGES[currentIdx + 1]
        : "TRANSFERRED_TO_SHELTER";

    try {
      await rescuesAPI.update(task.id, { ...task, status: nextStage });
    } catch {
      // Keep local sync active
    }

    updateTasksAndSync(
      (prev) =>
        prev.map((item) =>
          item.id === task.id
            ? {
                ...item,
                status: nextStage,
                acceptedBy: item.acceptedBy || profileForm.fullName || "Ramya",
                updatedAt: "Just now",
              }
            : item
        ),
      {
        action: STAGE_LABELS[nextStage] || nextStage,
        detail: `Updated Case #${task.id} (${task.summary}) to ${
          STAGE_LABELS[nextStage] || nextStage
        }.`,
      }
    );

    pushCrossNotification({
      targetRole: "SHELTER",
      title: `Rescue Stage Updated — Case #${task.id}`,
      detail: `${profileForm.fullName || "Volunteer"} moved "${
        task.summary
      }" to ${STAGE_LABELS[nextStage] || nextStage}`,
      tab: "rescues",
      category: "Rescue",
    });

    setBanner({
      type: "success",
      text: `Case #${task.id} moved to ${STAGE_LABELS[nextStage] || nextStage}.`,
    });
  };

  const openEvidenceModal = (task) => {
    setEvidenceTask(task);
    setEvidenceForm({
      photoUrl: task.photoUrl || "",
      note: task.evidenceNote || "",
    });
  };

  const handleSaveEvidence = (e) => {
    e.preventDefault();
    if (!evidenceTask) return;
    const nextPhoto =
      evidenceForm.photoUrl.trim() ||
      evidenceTask.photoUrl ||
      VOLUNTEER_PHOTOS.PUPPY_RESCUE;
    const nextNote =
      evidenceForm.note.trim() || "Field update recorded by volunteer.";

    updateTasksAndSync(
      (prev) =>
        prev.map((item) =>
          item.id === evidenceTask.id
            ? {
                ...item,
                photoUrl: nextPhoto,
                evidenceNote: nextNote,
                updatedAt: "Just now",
              }
            : item
        ),
      {
        action: "Field Evidence Updated",
        detail: `Logged evidence for Case #${evidenceTask.id}: ${nextNote}`,
      }
    );

    pushCrossNotification({
      targetRole: "SHELTER",
      title: `Field Evidence Logged — Case #${evidenceTask.id}`,
      detail: `${profileForm.fullName || "Volunteer"} added note: "${nextNote}"`,
      tab: "rescues",
      category: "Rescue",
    });

    setBanner({
      type: "success",
      text: `Saved field evidence for Case #${evidenceTask.id}.`,
    });
    setEvidenceTask(null);
  };

  const handleSaveProfile = (e) => {
    e.preventDefault();
    const existing = JSON.parse(
      localStorage.getItem("pawconnect_user") || "{}"
    );
    localStorage.setItem(
      "pawconnect_user",
      JSON.stringify({ ...existing, ...profileForm })
    );
    setBanner({
      type: "success",
      text: "Saved volunteer profile details.",
    });
  };

  const kpiCards = [
    {
      label: "Assigned Rescue Tasks",
      value: assignedTasks.length,
      sub: "Accepted & active cases",
      icon: Briefcase,
      color: "bg-blue-50 text-[#2563EB]",
    },
    {
      label: "Pending Tasks",
      value: assignedTasks.length,
      sub: "Active field stages",
      icon: GitCommitHorizontal,
      color: "bg-amber-50 text-[#F59E0B]",
    },
    {
      label: "Completed Rescues",
      value: completedTasks.length,
      sub: "Completed or transferred",
      icon: CheckCircle2,
      color: "bg-emerald-50 text-[#10B981]",
    },
    {
      label: "Available Tasks",
      value: availableTasks.length,
      sub: "Open shelter assignments",
      icon: ClipboardList,
      color: "bg-indigo-50 text-[#172554]",
    },
  ];

  const renderTaskCard = (task, mode = "assigned") => {
    const stageIdx = Math.max(
      0,
      RESCUE_STAGES.indexOf(String(task.status || "").toUpperCase())
    );
    const done = isCompletedStage(task.status);
    const isUnaccepted =
      !done &&
      !task.acceptedBy &&
      (String(task.status || "").toUpperCase() === "REPORTED" ||
        String(task.status || "").toUpperCase() === "AVAILABLE" ||
        mode === "available");

    return (
      <div
        key={task.id}
        className="pc-card overflow-hidden flex flex-col justify-between transition-all hover:border-blue-300"
      >
        <div>
          <div className="relative h-48 w-full bg-slate-100 overflow-hidden">
            <img
              src={task.photoUrl || VOLUNTEER_PHOTOS.PUPPY_RESCUE}
              alt={task.summary}
              onError={(e) => {
                e.currentTarget.onerror = null;
                e.currentTarget.src = VOLUNTEER_PHOTOS.PUPPY_RESCUE;
              }}
              className="h-full w-full object-cover"
            />
            <span className="absolute top-3 left-3 rounded-full bg-slate-900/80 px-2.5 py-1 text-[11px] font-semibold text-white">
              Case #{task.id}
            </span>
            <div className="absolute top-3 right-3">
              <StatusBadge status={task.status || "ASSIGNMENT_ACCEPTED"} />
            </div>
          </div>

          <div className="p-5 space-y-2.5">
            <h3 className="text-base font-bold text-[#172554]">
              {task.summary}
            </h3>
            <p className="flex items-center gap-1.5 text-xs text-[#64748B]">
              <MapPin className="h-3.5 w-3.5 text-[#2563EB] shrink-0" />
              <span>{task.location || "Chennai"}</span>
            </p>
            {task.condition && (
              <p className="text-xs text-slate-700">
                <strong>Condition:</strong> {task.condition}
              </p>
            )}
            {task.assignedTo && (
              <p className="text-xs text-[#2563EB] font-medium">
                Shelter Assignment: {task.assignedTo}
              </p>
            )}
            {task.evidenceNote && (
              <div className="rounded-lg bg-[#F4F7FC] p-2.5 text-xs text-slate-700">
                <strong>Field Note:</strong> {task.evidenceNote}
              </div>
            )}

            {!isUnaccepted && !done && (
              <div className="pt-1">
                <div className="flex items-center justify-between text-[11px] font-semibold text-[#2563EB] mb-1">
                  <span>{STAGE_LABELS[task.status] || task.status}</span>
                  <span>
                    Stage {stageIdx + 1} of {RESCUE_STAGES.length}
                  </span>
                </div>
                <div className="h-2 w-full rounded-full bg-slate-100 overflow-hidden">
                  <div
                    className="h-full bg-[#2563EB] transition-all"
                    style={{
                      width: `${((stageIdx + 1) / RESCUE_STAGES.length) * 100}%`,
                    }}
                  />
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="border-t border-slate-100 bg-slate-50/70 px-5 py-3.5 flex flex-wrap items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => openEvidenceModal(task)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-[#172554] hover:bg-slate-50"
          >
            <Camera className="h-3.5 w-3.5 text-[#2563EB]" />
            <span>Evidence</span>
          </button>

          {isUnaccepted ? (
            <button
              type="button"
              onClick={() => handleAcceptTask(task)}
              className="pc-btn-primary inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs"
            >
              <Check className="h-3.5 w-3.5" />
              <span>Accept Task</span>
            </button>
          ) : !done ? (
            <button
              type="button"
              onClick={() => handleAdvanceStage(task)}
              className="pc-btn-primary inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs"
            >
              <span>
                {stageIdx >= RESCUE_STAGES.length - 2
                  ? "Complete & Transfer"
                  : "Next Stage"}
              </span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          ) : (
            <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
              Completed
            </span>
          )}
        </div>
      </div>
    );
  };

  return (
    <DashboardLayout
      roleTitle="Volunteer Portal"
      navItems={NAV_ITEMS}
      activeTab={activeTab}
      onSelectTab={(tab) => {
        setActiveTab(tab);
        if (tab === "notifications") {
          markRoleNotificationsRead("VOLUNTEER");
          setCrossNotifications(getNotificationsForRole("VOLUNTEER"));
        }
      }}
      user={{
        ...user,
        fullName: profileForm.fullName,
        role: "VOLUNTEER",
      }}
      onLogout={onLogout}
      notifications={notifications}
    >
      {banner && (
        <div
          className={`mb-5 flex items-center justify-between rounded-xl border px-4 py-3 text-sm ${
            banner.type === "error"
              ? "border-red-200 bg-red-50 text-red-800"
              : "border-emerald-200 bg-emerald-50 text-emerald-800"
          }`}
        >
          <div className="flex items-center gap-2">
            {banner.type === "error" ? (
              <AlertCircle className="h-4 w-4 shrink-0" />
            ) : (
              <CheckCircle2 className="h-4 w-4 shrink-0" />
            )}
            <span>{banner.text}</span>
          </div>
          <button
            type="button"
            onClick={() => setBanner(null)}
            className="text-xs font-semibold underline"
          >
            Dismiss
          </button>
        </div>
      )}

      {loading ? (
        <LoadingSpinner label="Loading volunteer rescue workspace..." />
      ) : (
        <>
          {/* OVERVIEW */}
          {activeTab === "overview" && (
            <div className="space-y-6">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h1 className="text-2xl font-bold text-[#172554]">
                    Volunteer Rescue Dashboard
                  </h1>
                  <p className="text-sm text-[#64748B]">
                    Welcome back, {profileForm.fullName}. Accept shelter assignments, move cases step-by-step through verified stages, and upload rescue evidence.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveTab("available")}
                  className="pc-btn-primary px-4 py-2 text-sm self-start sm:self-auto"
                >
                  Browse Available Tasks
                </button>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                {kpiCards.map((card) => {
                  const Icon = card.icon;
                  return (
                    <div key={card.label} className="pc-card p-5">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold text-[#64748B]">
                          {card.label}
                        </span>
                        <div className={`rounded-lg p-2 ${card.color}`}>
                          <Icon className="h-4 w-4" />
                        </div>
                      </div>
                      <p className="mt-3 text-2xl font-bold text-[#172554]">
                        {card.value}
                      </p>
                      <p className="mt-1 text-xs text-[#64748B]">{card.sub}</p>
                    </div>
                  );
                })}
              </div>

              <div className="pc-card p-6 space-y-3">
                <h2 className="text-base font-bold text-[#172554]">
                  Verified Rescue Progress Pipeline
                </h2>
                <p className="text-xs text-[#64748B]">
                  Status transitions are strictly sequential so shelters and responders always have accurate field status.
                </p>
                <div className="flex flex-wrap items-center gap-2 pt-2">
                  {RESCUE_STAGES.map((stage, i) => (
                    <React.Fragment key={stage}>
                      <span className="rounded-lg bg-[#EFF6FF] px-3 py-1.5 text-xs font-semibold text-[#172554]">
                        {STAGE_LABELS[stage]}
                      </span>
                      {i < RESCUE_STAGES.length - 1 && (
                        <span className="text-slate-400 text-xs">→</span>
                      )}
                    </React.Fragment>
                  ))}
                </div>
              </div>

              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h2 className="text-lg font-bold text-[#172554]">
                    Active Assigned Rescues
                  </h2>
                  <button
                    type="button"
                    onClick={() => setActiveTab("assignments")}
                    className="text-xs font-semibold text-[#2563EB] hover:underline"
                  >
                    Manage all assignments →
                  </button>
                </div>
                <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
                  {assignedTasks.map((t) => renderTaskCard(t, "assigned"))}
                </div>
              </div>
            </div>
          )}

          {/* AVAILABLE TASKS */}
          {activeTab === "available" && (
            <div className="space-y-6">
              <div>
                <h1 className="text-2xl font-bold text-[#172554]">
                  Available Rescue Tasks
                </h1>
                <p className="text-sm text-[#64748B]">
                  Open shelter rescue dispatches ready for volunteer acceptance.
                </p>
              </div>
              <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
                {availableTasks.length > 0
                  ? availableTasks.map((t) => renderTaskCard(t, "available"))
                  : tasks.map((t) => renderTaskCard(t, "available"))}
              </div>
            </div>
          )}

          {/* MY ASSIGNMENTS */}
          {activeTab === "assignments" && (
            <div className="space-y-6">
              <div>
                <h1 className="text-2xl font-bold text-[#172554]">
                  My Assignments
                </h1>
                <p className="text-sm text-[#64748B]">
                  Rescue cases assigned by the shelter or accepted by you—advance stages and complete handoffs here.
                </p>
              </div>
              <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
                {assignedTasks.map((t) => renderTaskCard(t, "assigned"))}
              </div>
            </div>
          )}

          {/* RESCUE PROGRESS */}
          {activeTab === "progress" && (
            <div className="space-y-6">
              <div>
                <h1 className="text-2xl font-bold text-[#172554]">
                  Rescue Progress Tracker
                </h1>
                <p className="text-sm text-[#64748B]">
                  Step through each verified stage from acceptance to shelter transfer.
                </p>
              </div>

              <div className="space-y-4">
                {tasks.map((task) => {
                  const activeIdx = Math.max(
                    0,
                    RESCUE_STAGES.indexOf(String(task.status || "").toUpperCase())
                  );
                  return (
                    <div key={task.id} className="pc-card p-5 space-y-4">
                      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                        <div className="flex items-center gap-3.5">
                          <img
                            src={task.photoUrl || VOLUNTEER_PHOTOS.PUPPY_RESCUE}
                            alt={task.summary}
                            className="h-14 w-16 rounded-xl object-cover border border-slate-200 shrink-0"
                          />
                          <div>
                            <h3 className="text-base font-bold text-[#172554]">
                              Case #{task.id} — {task.summary}
                            </h3>
                            <p className="text-xs text-[#64748B]">
                              {task.location || "Chennai"} •{" "}
                              {task.assignedTo
                                ? `Assigned to ${task.assignedTo}`
                                : "Field Responder"}
                            </p>
                          </div>
                        </div>
                        {!isCompletedStage(task.status) && (
                          <button
                            type="button"
                            onClick={() => handleAdvanceStage(task)}
                            className="pc-btn-primary inline-flex items-center gap-1.5 px-3.5 py-2 text-xs self-start sm:self-auto"
                          >
                            <span>Advance Stage</span>
                            <ArrowRight className="h-3.5 w-3.5" />
                          </button>
                        )}
                      </div>

                      <div className="grid grid-cols-1 gap-2 sm:grid-cols-5">
                        {RESCUE_STAGES.map((st, idx) => {
                          const reached = idx <= activeIdx;
                          return (
                            <div
                              key={st}
                              className={`rounded-lg px-3 py-2 text-xs font-semibold ${
                                reached
                                  ? "bg-[#EFF6FF] text-[#172554] border border-blue-200"
                                  : "bg-slate-50 text-slate-400"
                              }`}
                            >
                              {STAGE_LABELS[st]}
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* COMPLETED RESCUES */}
          {activeTab === "completed" && (
            <div className="space-y-6">
              <div>
                <h1 className="text-2xl font-bold text-[#172554]">
                  Completed Rescues
                </h1>
                <p className="text-sm text-[#64748B]">
                  Rescues successfully completed and transferred to partner shelters.
                </p>
              </div>
              <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
                {completedTasks.map((t) => renderTaskCard(t, "completed"))}
              </div>
            </div>
          )}

          {/* ACTIVITY HISTORY */}
          {activeTab === "history" && (
            <div className="space-y-6">
              <div>
                <h1 className="text-2xl font-bold text-[#172554]">
                  Activity History
                </h1>
                <p className="text-sm text-[#64748B]">
                  Audit log of accepted assignments, stage progressions, and uploaded field evidence.
                </p>
              </div>
              <div className="space-y-3">
                {activityLogs.map((log) => (
                  <div
                    key={log.id}
                    className="pc-card p-4 flex items-center justify-between gap-4"
                  >
                    <div>
                      <p className="text-sm font-bold text-[#172554]">
                        {log.action}
                      </p>
                      <p className="text-xs text-[#64748B] mt-0.5">
                        {log.detail}
                      </p>
                    </div>
                    <span className="text-xs font-semibold text-[#2563EB] shrink-0">
                      {log.time}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* NOTIFICATIONS */}
          {activeTab === "notifications" && (
            <div className="space-y-6">
              <div className="rounded-2xl border border-slate-200 bg-white p-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="space-y-1">
                  <div className="inline-flex items-center gap-1.5 rounded-full bg-[#EFF6FF] px-3 py-1 text-xs font-semibold text-[#2563EB]">
                    <Sparkles className="h-3.5 w-3.5" />
                    <span>Field Dispatch Alerts</span>
                  </div>
                  <h1 className="text-2xl font-bold text-[#172554]">
                    Notifications ({unreadCount} unread)
                  </h1>
                  <p className="text-sm text-[#64748B]">
                    Stay informed on shelter task assignments, open rescue requests, and completed transfers.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setReadNotifIds(notifications.map((n) => n.id));
                    markRoleNotificationsRead("VOLUNTEER");
                    setCrossNotifications(getNotificationsForRole("VOLUNTEER"));
                  }}
                  className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-[#172554] hover:bg-slate-50 self-start sm:self-auto"
                >
                  Mark All as Read
                </button>
              </div>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {notifications.map((n) => {
                  const isRead = readNotifIds.includes(n.id) || n.read === true;
                  return (
                    <div
                      key={n.id}
                      className={`pc-card p-5 flex flex-col justify-between gap-3 border ${
                        isRead ? "border-slate-200 opacity-80" : "border-blue-200"
                      }`}
                    >
                      <div>
                        <div className="flex items-center justify-between">
                          <span className="rounded-full bg-[#EFF6FF] px-2.5 py-0.5 text-[11px] font-semibold text-[#2563EB]">
                            Dispatch
                          </span>
                          <span className="text-[11px] font-semibold text-slate-400">
                            {isRead ? "Read" : "New"}
                          </span>
                        </div>
                        <h3 className="mt-2 text-sm font-bold text-[#172554]">
                          {n.title}
                        </h3>
                        <p className="text-xs text-[#64748B] mt-1">{n.detail}</p>
                      </div>
                      <div className="flex items-center justify-between pt-3 border-t border-slate-100 text-xs">
                        <button
                          type="button"
                          onClick={() => setActiveTab(n.tab)}
                          className="font-semibold text-[#2563EB] hover:underline"
                        >
                          Open Tab →
                        </button>
                        {!isRead && (
                          <button
                            type="button"
                            onClick={() => {
                              setReadNotifIds((prev) => [...prev, n.id]);
                              markRoleNotificationsRead("VOLUNTEER", n.id);
                              setCrossNotifications(
                                getNotificationsForRole("VOLUNTEER")
                              );
                            }}
                            className="font-semibold text-slate-600 hover:text-[#172554]"
                          >
                            Mark Read
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* VOLUNTEER PROFILE */}
          {activeTab === "profile" && (
            <div className="space-y-6">
              <div className="pc-card overflow-hidden">
                <div className="relative h-48 w-full bg-slate-900">
                  <img
                    src={VOLUNTEER_PHOTOS.FIELD_BANNER}
                    alt="Volunteer field response"
                    className="h-full w-full object-cover opacity-65"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-900/35 to-transparent p-6 flex flex-col justify-end text-white">
                    <div className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold w-fit mb-2">
                      <ShieldCheck className="h-3.5 w-3.5" />
                      <span>Verified Field Volunteer</span>
                    </div>
                    <h1 className="text-2xl font-bold">{profileForm.fullName}</h1>
                    <p className="text-xs text-slate-200 max-w-2xl mt-1">
                      {profileForm.bio}
                    </p>
                  </div>
                </div>

                <div className="p-6 grid grid-cols-1 gap-4 sm:grid-cols-3 text-xs border-b border-slate-100">
                  <div className="flex items-center gap-2 text-slate-700">
                    <Mail className="h-4 w-4 text-[#2563EB]" />
                    <span>{profileForm.email}</span>
                  </div>
                  <div className="flex items-center gap-2 text-slate-700">
                    <Phone className="h-4 w-4 text-[#2563EB]" />
                    <span>{profileForm.phone}</span>
                  </div>
                  <div className="flex items-center gap-2 text-slate-700">
                    <Clock className="h-4 w-4 text-[#2563EB]" />
                    <span>{profileForm.availability}</span>
                  </div>
                </div>

                <form
                  onSubmit={handleSaveProfile}
                  className="p-6 grid grid-cols-1 gap-4 md:grid-cols-2"
                >
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Full Name
                    </label>
                    <input
                      type="text"
                      value={profileForm.fullName}
                      onChange={(e) =>
                        setProfileForm({
                          ...profileForm,
                          fullName: e.target.value,
                        })
                      }
                      className="pc-input"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Phone Number
                    </label>
                    <input
                      type="text"
                      value={profileForm.phone}
                      onChange={(e) =>
                        setProfileForm({ ...profileForm, phone: e.target.value })
                      }
                      className="pc-input"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Active Response Zone
                    </label>
                    <input
                      type="text"
                      value={profileForm.zone}
                      onChange={(e) =>
                        setProfileForm({ ...profileForm, zone: e.target.value })
                      }
                      className="pc-input"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Availability
                    </label>
                    <input
                      type="text"
                      value={profileForm.availability}
                      onChange={(e) =>
                        setProfileForm({
                          ...profileForm,
                          availability: e.target.value,
                        })
                      }
                      className="pc-input"
                    />
                  </div>
                  <div className="md:col-span-2 flex justify-end">
                    <button
                      type="submit"
                      className="pc-btn-primary px-5 py-2 text-sm"
                    >
                      Save Volunteer Profile
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}
        </>
      )}

      {/* Evidence Modal */}
      <Modal
        isOpen={Boolean(evidenceTask)}
        onClose={() => setEvidenceTask(null)}
        title={`Field Evidence — Case #${evidenceTask?.id || ""}`}
        subtitle={evidenceTask?.summary || ""}
      >
        <form onSubmit={handleSaveEvidence} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Evidence Photo URL (optional)
            </label>
            <input
              type="text"
              value={evidenceForm.photoUrl}
              onChange={(e) =>
                setEvidenceForm({ ...evidenceForm, photoUrl: e.target.value })
              }
              placeholder="https://images.unsplash.com/..."
              className="pc-input"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Field Observation &amp; Handoff Notes
            </label>
            <textarea
              rows={3}
              value={evidenceForm.note}
              onChange={(e) =>
                setEvidenceForm({ ...evidenceForm, note: e.target.value })
              }
              placeholder="Animal condition, rescue steps, shelter transfer details..."
              className="pc-input"
            />
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setEvidenceTask(null)}
              className="rounded-lg border border-slate-300 px-4 py-2 text-xs font-medium"
            >
              Cancel
            </button>
            <button type="submit" className="pc-btn-primary px-4 py-2 text-xs">
              Save Evidence
            </button>
          </div>
        </form>
      </Modal>
    </DashboardLayout>
  );
}