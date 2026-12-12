import React, { useEffect, useMemo, useState } from "react";
import {
  LayoutDashboard,
  Users,
  CalendarCheck,
  FileHeart,
  Pill,
  Syringe,
  Award,
  Repeat,
  BarChart3,
  Bell,
  Stethoscope,
  Plus,
  CheckCircle2,
  AlertCircle,
  Sparkles,
  Maximize2,
  Crop,
  Download,
  Printer,
  Check,
  MapPin,
  Phone,
  Mail,
  ShieldCheck,
} from "lucide-react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";
import DashboardLayout from "../../layouts/DashboardLayout";
import StatusBadge from "../../components/ui/StatusBadge";
import LoadingSpinner from "../../components/ui/LoadingSpinner";
import DataTable from "../../components/ui/DataTable";
import Modal from "../../components/ui/Modal";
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
  { id: "patients", label: "My Patients", icon: Users },
  { id: "appointments", label: "Appointment Management", icon: CalendarCheck },
  { id: "medical-records", label: "Medical Records & Diagnosis", icon: FileHeart },
  { id: "prescriptions", label: "Digital Prescriptions", icon: Pill },
  { id: "vaccinations", label: "Vaccination Management", icon: Syringe },
  { id: "certificates", label: "Health Certificates", icon: Award },
  { id: "follow-ups", label: "Follow-up Management", icon: Repeat },
  { id: "reports", label: "Reports & Analytics", icon: BarChart3 },
  { id: "notifications", label: "Notifications", icon: Bell },
  { id: "profile", label: "Professional Profile", icon: Stethoscope },
];

const VET_PHOTOS = {
  BUDDY:
    "https://images.unsplash.com/photo-1633722715463-d30f4f325e24?auto=format&fit=crop&w=900&q=80",
  LUNA:
    "https://images.unsplash.com/photo-1518791841217-8f162f1e1131?auto=format&fit=crop&w=900&q=80",
  CLOVER:
    "https://images.unsplash.com/photo-1585110396000-c9ffd4e4b308?auto=format&fit=crop&w=900&q=80",
  KIWI:
    "https://images.unsplash.com/photo-1552728089-57bdde30beb3?auto=format&fit=crop&w=900&q=80",
  CLINIC_BANNER:
    "https://images.unsplash.com/photo-1576201836106-db1758fd1c97?auto=format&fit=crop&w=1200&q=80",
};

const INITIAL_PATIENTS = [
  {
    id: "PAT-1",
    name: "Buddy",
    species: "DOG",
    breed: "Golden Retriever",
    age: 2,
    weightKg: "26.4 kg",
    ownerName: "Anurag",
    location: "Nanganallur, Chennai",
    vaccineStatus: "Up to date",
    photoUrl: VET_PHOTOS.BUDDY,
  },
  {
    id: "PAT-2",
    name: "Luna",
    species: "CAT",
    breed: "Persian",
    age: 2,
    weightKg: "4.2 kg",
    ownerName: "Kavya Nair",
    location: "Velachery, Chennai",
    vaccineStatus: "FVRCP & Rabies Current",
    photoUrl: VET_PHOTOS.LUNA,
  },
  {
    id: "PAT-3",
    name: "Clover",
    species: "RABBIT",
    breed: "Holland Lop",
    age: 1,
    weightKg: "1.9 kg",
    ownerName: "Anurag",
    location: "Pallavaram, Chennai",
    vaccineStatus: "Wellness Cleared",
    photoUrl: VET_PHOTOS.CLOVER,
  },
  {
    id: "PAT-4",
    name: "Kiwi",
    species: "BIRD",
    breed: "Budgie",
    age: 1,
    weightKg: "0.04 kg",
    ownerName: "Meera Krishnan",
    location: "Mylapore, Chennai",
    vaccineStatus: "Avian Check Complete",
    photoUrl: VET_PHOTOS.KIWI,
  },
];

const DEFAULT_SHARED_APPOINTMENTS = [
  {
    id: 501,
    petName: "Buddy",
    ownerName: "Anurag",
    vetName: "Dr. Vasan",
    clinic: "Marina Pet Care Clinic",
    date: "2026-12-15",
    slot: "11:00 AM",
    reason: "Routine health & vaccination check",
    status: "CONFIRMED",
  },
  {
    id: 502,
    petName: "Luna",
    ownerName: "Kavya Nair",
    vetName: "Dr. Vasan",
    clinic: "Marina Pet Care Clinic",
    date: "2026-12-16",
    slot: "04:00 PM",
    reason: "Coat grooming & annual checkup",
    status: "PENDING",
  },
];

const INITIAL_MEDICAL_RECORDS = [
  {
    id: "MR-301",
    petName: "Buddy",
    ownerName: "Anurag",
    diagnosis: "Healthy adult Golden Retriever; mild seasonal dry skin",
    vitals: "Temp 38.4°C • HR 88 bpm • 26.4 kg",
    treatmentPlan: "Omega-3 coat supplement & routine hydration",
    date: "2026-12-05",
  },
  {
    id: "MR-302",
    petName: "Luna",
    ownerName: "Kavya Nair",
    diagnosis: "Clear respiratory & ocular exam; healthy indoor weight",
    vitals: "Temp 38.2°C • HR 126 bpm • 4.2 kg",
    treatmentPlan: "Continue regular brushing & hairball care",
    date: "2026-12-07",
  },
];

const INITIAL_PRESCRIPTIONS = [
  {
    id: "RX-801",
    petName: "Buddy",
    medicineName: "Simparica Trio Chewable",
    dosage: "20 mg",
    frequency: "Once monthly",
    duration: "3 months",
    instructions: "Administer after meals",
    date: "2026-12-05",
  },
  {
    id: "RX-802",
    petName: "Luna",
    medicineName: "Laxatone Hairball Gel",
    dosage: "2.5 mL",
    frequency: "Twice weekly",
    duration: "14 days",
    instructions: "Apply to paw or mix with treat",
    date: "2026-12-07",
  },
];

const INITIAL_VACCINATIONS = [
  {
    id: "VAC-11",
    petName: "Buddy",
    vaccineName: "Anti-Rabies & DHPPiL Booster",
    administeredDate: "2026-11-18",
    nextDueDate: "2027-11-18",
    status: "COMPLETED",
  },
  {
    id: "VAC-12",
    petName: "Luna",
    vaccineName: "FVRCP Core Feline Vaccine",
    administeredDate: "2026-10-12",
    nextDueDate: "2027-10-12",
    status: "COMPLETED",
  },
  {
    id: "VAC-13",
    petName: "Clover",
    vaccineName: "Annual Small Mammal Check & Booster",
    administeredDate: "2026-12-18",
    nextDueDate: "2027-12-18",
    status: "SCHEDULED",
  },
];

const INITIAL_CERTIFICATES = [
  {
    id: "HC-2026-509",
    petName: "Buddy",
    ownerName: "Anurag",
    certificateType: "Fit-to-Travel & Vaccination Clearance",
    issuedDate: "2026-12-11",
    notes: "Vaccinated against Rabies & DHPPiL; clinically fit.",
  },
];

const INITIAL_FOLLOWUPS = [
  {
    id: "FU-71",
    petName: "Buddy",
    ownerName: "Anurag",
    followUpDate: "2026-12-20",
    purpose: "Coat & skin hydration check",
    status: "SCHEDULED",
  },
  {
    id: "FU-72",
    petName: "Luna",
    ownerName: "Kavya Nair",
    followUpDate: "2026-12-22",
    purpose: "Routine dental & ear check",
    status: "SCHEDULED",
  },
];

export default function VeterinarianDashboard({ user, onLogout }) {
  const [activeTab, setActiveTab] = useState("overview");
  const [loading, setLoading] = useState(true);
  const [banner, setBanner] = useState(null);

  const [patients] = useState(INITIAL_PATIENTS);
  const [fullViewMap, setFullViewMap] = useState({});

  const [appointments, setAppointments] = useState(() =>
    readSyncList(SYNC_KEYS.APPOINTMENTS, DEFAULT_SHARED_APPOINTMENTS)
  );
  const [slots, setSlots] = useState([
    "09:30 AM",
    "11:00 AM",
    "02:30 PM",
    "04:00 PM",
  ]);
  const [newSlot, setNewSlot] = useState("");
  const [reschedulingApt, setReschedulingApt] = useState(null);
  const [rescheduleForm, setRescheduleForm] = useState({
    date: "",
    slot: "11:00 AM",
  });

  const [medicalRecords, setMedicalRecords] = useState(INITIAL_MEDICAL_RECORDS);
  const [medForm, setMedForm] = useState({
    petName: "Buddy",
    ownerName: "Anurag",
    diagnosis: "",
    vitals: "Temp 38.4°C • HR 90 bpm",
    treatmentPlan: "",
    date: new Date().toISOString().slice(0, 10),
  });

  const [prescriptions, setPrescriptions] = useState(() => {
    const synced = readSyncList(SYNC_KEYS.PRESCRIPTIONS, null);
    return Array.isArray(synced) && synced.length > 0
      ? synced
      : INITIAL_PRESCRIPTIONS;
  });
  const [rxForm, setRxForm] = useState({
    petName: "",
    medicineName: "",
    dosage: "",
    frequency: "Twice daily",
    duration: "7 days",
    instructions: "Administer after meals",
  });

  const [vaccinations, setVaccinations] = useState(INITIAL_VACCINATIONS);
  const [vacForm, setVacForm] = useState({
    petName: "Buddy",
    vaccineName: "",
    administeredDate: new Date().toISOString().slice(0, 10),
    nextDueDate: "2027-12-11",
    status: "COMPLETED",
  });

  const [certificates, setCertificates] = useState(() => {
    const synced = readSyncList(SYNC_KEYS.VET_CERTIFICATES, null);
    return Array.isArray(synced) && synced.length > 0
      ? synced
      : INITIAL_CERTIFICATES;
  });
  const [certForm, setCertForm] = useState({
    petName: "Buddy",
    ownerName: "Anurag",
    certificateType: "Fit-to-Travel & Vaccination Clearance",
    issuedDate: new Date().toISOString().slice(0, 10),
    notes: "Clinically fit and vaccinated up to date.",
  });

  const [followUps, setFollowUps] = useState(INITIAL_FOLLOWUPS);
  const [followUpForm, setFollowUpForm] = useState({
    petName: "Buddy",
    ownerName: "Anurag",
    followUpDate: "2026-12-24",
    purpose: "Post-vaccination wellness check",
  });

  const [crossNotifications, setCrossNotifications] = useState(() =>
    getNotificationsForRole("VET")
  );
  const [readNotifIds, setReadNotifIds] = useState([]);

  const [vetProfile, setVetProfile] = useState({
    fullName: user?.fullName || user?.name || "Dr. Vasan",
    licenseNo: "TN-SVC-2026-9042",
    specialization: "Companion Animal Medicine, Surgery & Preventive Care",
    clinicName: "Marina Pet Care Clinic",
    phone: "+91 44 2491 7740",
    email: user?.email || "dr.vasan@pawconnect.org",
    address: "No. 42, Lattice Bridge Road, Adyar, Chennai 600020",
    bio: "Compassionate veterinarian caring for dogs, cats, rabbits, and birds with gentle handling, accurate diagnostics, and digital health records.",
  });

  useEffect(() => {
    const syncStores = () => {
      setAppointments(
        readSyncList(SYNC_KEYS.APPOINTMENTS, DEFAULT_SHARED_APPOINTMENTS)
      );
      const syncedRx = readSyncList(SYNC_KEYS.PRESCRIPTIONS, null);
      if (Array.isArray(syncedRx) && syncedRx.length > 0) {
        setPrescriptions(syncedRx);
      }
      const syncedCerts = readSyncList(SYNC_KEYS.VET_CERTIFICATES, null);
      if (Array.isArray(syncedCerts) && syncedCerts.length > 0) {
        setCertificates(syncedCerts);
      }
      setCrossNotifications(getNotificationsForRole("VET"));
    };

    syncStores();
    window.addEventListener("storage", syncStores);
    window.addEventListener("pawconnect-sync", syncStores);
    return () => {
      window.removeEventListener("storage", syncStores);
      window.removeEventListener("pawconnect-sync", syncStores);
    };
  }, []);

  useEffect(() => {
    setLoading(true);
    const existingApts = readSyncList(SYNC_KEYS.APPOINTMENTS, []);
    if (existingApts.length > 0) {
      setAppointments(existingApts);
    } else {
      setAppointments(DEFAULT_SHARED_APPOINTMENTS);
      writeSyncList(SYNC_KEYS.APPOINTMENTS, DEFAULT_SHARED_APPOINTMENTS);
    }

    const existingRx = readSyncList(SYNC_KEYS.PRESCRIPTIONS, []);
    if (existingRx.length === 0) {
      writeSyncList(SYNC_KEYS.PRESCRIPTIONS, INITIAL_PRESCRIPTIONS);
    }

    const existingCerts = readSyncList(SYNC_KEYS.VET_CERTIFICATES, []);
    if (existingCerts.length === 0) {
      writeSyncList(SYNC_KEYS.VET_CERTIFICATES, INITIAL_CERTIFICATES);
    }

    setLoading(false);
  }, []);

  const updateAppointmentsAndSync = (updater) => {
    setAppointments((prev) => {
      const next = typeof updater === "function" ? updater(prev) : updater;
      writeSyncList(SYNC_KEYS.APPOINTMENTS, next);
      return next;
    });
  };

  const handleAddSlot = (e) => {
    e.preventDefault();
    const cleaned = newSlot.trim();
    if (!cleaned) return;
    if (!slots.includes(cleaned)) {
      setSlots((prev) => [...prev, cleaned]);
    }
    setNewSlot("");
    setBanner({ type: "success", text: `Added availability slot ${cleaned}.` });
  };

  const handleAppointmentStatus = (apt, nextStatus) => {
    updateAppointmentsAndSync((prev) =>
      prev.map((item) =>
        item.id === apt.id ? { ...item, status: nextStatus } : item
      )
    );

    pushCrossNotification({
      targetRole: "ADOPTER",
      title: `Vet Appointment ${nextStatus} — ${apt.petName}`,
      detail: `${vetProfile.fullName} marked ${apt.date} (${
        apt.slot || "11:00 AM"
      }) as ${nextStatus}`,
      tab: "vet-appointments",
      category: "Appointment",
    });

    setBanner({
      type: "success",
      text: `Appointment for ${apt.petName} marked as ${nextStatus}.`,
    });
  };

  const handleRescheduleSubmit = (e) => {
    e.preventDefault();
    if (!reschedulingApt || !rescheduleForm.date) return;
    updateAppointmentsAndSync((prev) =>
      prev.map((item) =>
        item.id === reschedulingApt.id
          ? {
              ...item,
              date: rescheduleForm.date,
              slot: rescheduleForm.slot,
              status: "CONFIRMED",
            }
          : item
      )
    );

    pushCrossNotification({
      targetRole: "ADOPTER",
      title: `Vet Appointment Rescheduled — ${reschedulingApt.petName}`,
      detail: `${vetProfile.fullName} moved visit to ${rescheduleForm.date} at ${rescheduleForm.slot}`,
      tab: "vet-appointments",
      category: "Appointment",
    });

    setBanner({
      type: "success",
      text: `Rescheduled ${reschedulingApt.petName}'s visit to ${rescheduleForm.date} (${rescheduleForm.slot}).`,
    });
    setReschedulingApt(null);
  };

  const handleAddMedicalRecord = (e) => {
    e.preventDefault();
    if (!medForm.petName.trim() || !medForm.diagnosis.trim()) return;
    setMedicalRecords((prev) => [
      {
        id: `MR-${Math.floor(400 + Math.random() * 599)}`,
        ...medForm,
        treatmentPlan:
          medForm.treatmentPlan.trim() || "Standard supportive care",
      },
      ...prev,
    ]);

    pushCrossNotification({
      targetRole: "ADOPTER",
      title: `New Medical Diagnosis — ${medForm.petName}`,
      detail: `${vetProfile.fullName} logged diagnosis: "${medForm.diagnosis.trim()}"`,
      tab: "health-records",
      category: "Medical",
    });

    setMedForm((prev) => ({ ...prev, diagnosis: "", treatmentPlan: "" }));
    setBanner({ type: "success", text: "Saved medical diagnosis record." });
  };

  const handleGeneratePrescription = (e) => {
    e.preventDefault();
    if (!rxForm.petName.trim() || !rxForm.medicineName.trim()) return;
    const record = {
      id: `RX-${Math.floor(810 + Math.random() * 189)}`,
      ...rxForm,
      vetName: vetProfile.fullName,
      clinic: vetProfile.clinicName,
      date: new Date().toISOString().slice(0, 10),
    };
    const updatedRx = [record, ...prescriptions];
    setPrescriptions(updatedRx);
    writeSyncList(SYNC_KEYS.PRESCRIPTIONS, updatedRx);

    pushCrossNotification({
      targetRole: "ADOPTER",
      title: `New Prescription Issued (${record.id}) — ${record.petName}`,
      detail: `${vetProfile.fullName} prescribed ${record.medicineName} (${
        record.dosage || "As directed"
      })`,
      tab: "health-records",
      category: "Prescription",
    });

    setRxForm((prev) => ({
      ...prev,
      petName: "",
      medicineName: "",
      dosage: "",
    }));
    setBanner({
      type: "success",
      text: `Generated prescription ${record.id} for ${record.petName}.`,
    });
  };

  const handleDownloadPrescription = (rx) => {
    const content = [
      "PAWCONNECT — DIGITAL VETERINARY PRESCRIPTION",
      "============================================",
      `Prescription ID: ${rx.id}`,
      `Veterinarian: ${rx.vetName || vetProfile.fullName} (${
        rx.clinic || vetProfile.clinicName
      })`,
      `Date: ${rx.date}`,
      `Pet Name: ${rx.petName}`,
      `Medicine: ${rx.medicineName}`,
      `Dosage: ${rx.dosage || "As directed"}`,
      `Frequency: ${rx.frequency}`,
      `Duration: ${rx.duration}`,
      `Instructions: ${rx.instructions}`,
    ].join("\n");
    const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${rx.petName.toLowerCase()}-${rx.id}-prescription.txt`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleAddVaccination = (e) => {
    e.preventDefault();
    if (!vacForm.petName.trim() || !vacForm.vaccineName.trim()) return;
    setVaccinations((prev) => [
      {
        id: `VAC-${Math.floor(20 + Math.random() * 79)}`,
        ...vacForm,
      },
      ...prev,
    ]);

    pushCrossNotification({
      targetRole: "ADOPTER",
      title: `Vaccination Updated — ${vacForm.petName}`,
      detail: `${vacForm.vaccineName} recorded (${vacForm.status}); next due ${vacForm.nextDueDate}`,
      tab: "health-records",
      category: "Vaccination",
    });

    setVacForm((prev) => ({ ...prev, vaccineName: "" }));
    setBanner({ type: "success", text: "Recorded vaccination schedule entry." });
  };

  const handleIssueHealthCertificate = (e) => {
    e.preventDefault();
    if (!certForm.petName.trim() || !certForm.ownerName.trim()) return;
    const cert = {
      id: `HC-2026-${Math.floor(510 + Math.random() * 489)}`,
      ...certForm,
      title: `${certForm.petName} — ${certForm.certificateType}`,
      vetName: `${vetProfile.fullName} (${vetProfile.clinicName})`,
      date: certForm.issuedDate,
    };
    const updatedCerts = [cert, ...certificates];
    setCertificates(updatedCerts);
    writeSyncList(SYNC_KEYS.VET_CERTIFICATES, updatedCerts);

    pushCrossNotification({
      targetRole: "ADOPTER",
      title: `Health Certificate Issued (${cert.id}) — ${cert.petName}`,
      detail: `${vetProfile.fullName} issued "${cert.certificateType}"`,
      tab: "certificates",
      category: "Certificate",
    });

    setBanner({
      type: "success",
      text: `Issued health certificate ${cert.id} for ${cert.petName}.`,
    });
  };

  const handleAddFollowUp = (e) => {
    e.preventDefault();
    if (!followUpForm.petName.trim() || !followUpForm.purpose.trim()) return;
    setFollowUps((prev) => [
      {
        id: `FU-${Math.floor(80 + Math.random() * 119)}`,
        ...followUpForm,
        status: "SCHEDULED",
      },
      ...prev,
    ]);

    pushCrossNotification({
      targetRole: "ADOPTER",
      title: `Follow-Up Scheduled — ${followUpForm.petName}`,
      detail: `${followUpForm.followUpDate}: ${followUpForm.purpose}`,
      tab: "vet-appointments",
      category: "Follow-up",
    });

    setFollowUpForm((prev) => ({ ...prev, purpose: "" }));
    setBanner({ type: "success", text: "Scheduled follow-up check." });
  };

  const handleSaveProfile = (e) => {
    e.preventDefault();
    const existing = JSON.parse(
      localStorage.getItem("pawconnect_user") || "{}"
    );
    localStorage.setItem(
      "pawconnect_user",
      JSON.stringify({ ...existing, ...vetProfile })
    );
    setBanner({
      type: "success",
      text: "Saved veterinarian profile details.",
    });
  };

  const openAppointmentsCount = useMemo(
    () =>
      appointments.filter(
        (a) => String(a.status || "").toUpperCase() !== "CANCELLED"
      ).length,
    [appointments]
  );

  const notifications = useMemo(() => {
    const items = [];
    crossNotifications.forEach((cn) => {
      items.push({
        id: cn.id,
        title: cn.title,
        detail: `${cn.detail} (${cn.createdAt})`,
        tab: cn.tab || "appointments",
        read: cn.read,
      });
    });
    appointments.forEach((apt) => {
      items.push({
        id: `vn-apt-${apt.id}`,
        title: `Appointment: ${apt.petName} (${apt.ownerName || "Adopter"})`,
        detail: `${apt.date} at ${apt.slot || "11:00 AM"} • ${apt.status}`,
        tab: "appointments",
      });
    });
    followUps.forEach((fu) => {
      items.push({
        id: `vn-fu-${fu.id}`,
        title: `Follow-Up Reminder: ${fu.petName}`,
        detail: `${fu.followUpDate} — ${fu.purpose}`,
        tab: "follow-ups",
      });
    });
    return items;
  }, [crossNotifications, appointments, followUps]);

  const unreadCount = useMemo(
    () =>
      notifications.filter((n) => !readNotifIds.includes(n.id) && !n.read)
        .length,
    [notifications, readNotifIds]
  );

  const chartData = useMemo(
    () => [
      { name: "Patients", count: patients.length },
      { name: "Appointments", count: openAppointmentsCount },
      { name: "Medical Logs", count: medicalRecords.length },
      { name: "Prescriptions", count: prescriptions.length },
      { name: "Vaccinations", count: vaccinations.length },
    ],
    [
      patients.length,
      openAppointmentsCount,
      medicalRecords.length,
      prescriptions.length,
      vaccinations.length,
    ]
  );

  const kpiCards = [
    {
      label: "Active Pet Patients",
      value: patients.length,
      sub: "Under clinic care",
      icon: Users,
      color: "bg-blue-50 text-[#2563EB]",
    },
    {
      label: "Booked Appointments",
      value: openAppointmentsCount,
      sub: "Synced with adopters",
      icon: CalendarCheck,
      color: "bg-emerald-50 text-[#10B981]",
    },
    {
      label: "Digital Prescriptions",
      value: prescriptions.length,
      sub: "Issued medication plans",
      icon: Pill,
      color: "bg-indigo-50 text-[#172554]",
    },
    {
      label: "Follow-Up Visits",
      value: followUps.length,
      sub: "Scheduled checkups",
      icon: Repeat,
      color: "bg-amber-50 text-[#F59E0B]",
    },
  ];

  return (
    <DashboardLayout
      roleTitle="Veterinarian Portal"
      navItems={NAV_ITEMS}
      activeTab={activeTab}
      onSelectTab={(tab) => {
        setActiveTab(tab);
        if (tab === "notifications") {
          markRoleNotificationsRead("VET");
          setCrossNotifications(getNotificationsForRole("VET"));
        }
      }}
      user={{
        ...user,
        fullName: vetProfile.fullName,
        role: "VET",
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
        <LoadingSpinner label="Loading veterinarian clinic workspace..." />
      ) : (
        <>
          {activeTab === "overview" && (
            <div className="space-y-6">
              <div className="rounded-2xl border border-slate-200 bg-white p-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="space-y-1">
                  <div className="inline-flex items-center gap-1.5 rounded-full bg-[#EFF6FF] px-3 py-1 text-xs font-semibold text-[#2563EB]">
                    <Sparkles className="h-3.5 w-3.5" />
                    <span>Companion Care &amp; Clinical Hub</span>
                  </div>
                  <h1 className="text-2xl font-bold text-[#172554]">
                    Welcome back, {vetProfile.fullName}
                  </h1>
                  <p className="text-sm text-[#64748B]">
                    Review adopter-booked appointments, write diagnoses &amp; prescriptions, manage vaccines, and issue health certificates.
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => setActiveTab("appointments")}
                    className="pc-btn-primary px-4 py-2 text-sm"
                  >
                    Manage Appointments
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab("prescriptions")}
                    className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-[#172554] hover:bg-slate-50"
                  >
                    New Prescription
                  </button>
                </div>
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

              <div className="pc-card p-5 space-y-3">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <h2 className="text-base font-bold text-[#172554]">
                      Clinic Availability Slots
                    </h2>
                    <p className="text-xs text-[#64748B]">
                      Slots available for adopter appointment booking.
                    </p>
                  </div>
                  <form onSubmit={handleAddSlot} className="flex items-center gap-2">
                    <input
                      type="text"
                      value={newSlot}
                      onChange={(e) => setNewSlot(e.target.value)}
                      placeholder="e.g., 05:30 PM"
                      className="pc-input py-1.5 text-xs w-36"
                    />
                    <button
                      type="submit"
                      className="pc-btn-primary inline-flex items-center gap-1 px-3 py-1.5 text-xs"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      <span>Add Slot</span>
                    </button>
                  </form>
                </div>
                <div className="flex flex-wrap gap-2">
                  {slots.map((slot) => (
                    <span
                      key={slot}
                      className="rounded-lg bg-[#EFF6FF] px-3 py-1 text-xs font-semibold text-[#172554]"
                    >
                      {slot}
                    </span>
                  ))}
                </div>
              </div>

              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h2 className="text-lg font-bold text-[#172554]">
                    Little Patients Spotlight
                  </h2>
                  <button
                    type="button"
                    onClick={() => setActiveTab("patients")}
                    className="text-xs font-semibold text-[#2563EB] hover:underline"
                  >
                    View all patients →
                  </button>
                </div>
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
                  {patients.map((pet) => (
                    <div key={pet.id} className="pc-card overflow-hidden">
                      <div className="h-44 w-full bg-slate-100 flex items-center justify-center p-2">
                        <img
                          src={pet.photoUrl}
                          alt={pet.name}
                          className="h-full w-full object-contain rounded-lg"
                        />
                      </div>
                      <div className="p-4 space-y-1">
                        <div className="flex items-center justify-between">
                          <h3 className="font-bold text-[#172554]">{pet.name}</h3>
                          <span className="rounded-full bg-[#EFF6FF] px-2 py-0.5 text-[10px] font-semibold text-[#2563EB]">
                            {pet.species}
                          </span>
                        </div>
                        <p className="text-xs text-[#64748B]">
                          {pet.breed} • {pet.weightKg}
                        </p>
                        <p className="text-xs text-slate-700">
                          Owner: <strong>{pet.ownerName}</strong>
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {activeTab === "patients" && (
            <div className="space-y-6">
              <div>
                <h1 className="text-2xl font-bold text-[#172554]">My Patients</h1>
                <p className="text-sm text-[#64748B]">
                  Companion profiles, owners, weights, and vaccination readiness.
                </p>
              </div>
              <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-4">
                {patients.map((pet) => {
                  const isFull = fullViewMap[pet.id] !== false;
                  return (
                    <div
                      key={pet.id}
                      className="pc-card overflow-hidden flex flex-col justify-between"
                    >
                      <div>
                        <div
                          className={`relative h-48 w-full bg-slate-100 overflow-hidden ${
                            isFull ? "flex items-center justify-center p-2" : ""
                          }`}
                        >
                          <img
                            src={pet.photoUrl}
                            alt={pet.name}
                            className={
                              isFull
                                ? "h-full w-full object-contain rounded-lg"
                                : "h-full w-full object-cover object-top"
                            }
                          />
                          <button
                            type="button"
                            onClick={() =>
                              setFullViewMap((prev) => ({
                                ...prev,
                                [pet.id]: !isFull,
                              }))
                            }
                            className="absolute bottom-2.5 right-2.5 inline-flex items-center gap-1 rounded-full bg-white/95 px-2.5 py-1 text-[11px] font-semibold text-[#172554] border border-slate-200"
                          >
                            {isFull ? (
                              <>
                                <Crop className="h-3 w-3 text-[#2563EB]" />
                                <span>Crop</span>
                              </>
                            ) : (
                              <>
                                <Maximize2 className="h-3 w-3 text-[#2563EB]" />
                                <span>Full Face</span>
                              </>
                            )}
                          </button>
                        </div>
                        <div className="p-4 space-y-1.5">
                          <h3 className="text-base font-bold text-[#172554]">
                            {pet.name}
                          </h3>
                          <p className="text-xs text-[#64748B]">
                            {pet.breed} • {pet.age} yr(s) • {pet.weightKg}
                          </p>
                          <p className="text-xs text-slate-700">
                            <strong>Guardian:</strong> {pet.ownerName} (
                            {pet.location})
                          </p>
                          <p className="text-xs font-medium text-emerald-700">
                            {pet.vaccineStatus}
                          </p>
                        </div>
                      </div>
                      <div className="border-t border-slate-100 bg-slate-50/70 px-4 py-3 flex items-center justify-between text-xs">
                        <button
                          type="button"
                          onClick={() => {
                            setMedForm((prev) => ({
                              ...prev,
                              petName: pet.name,
                              ownerName: pet.ownerName,
                            }));
                            setActiveTab("medical-records");
                          }}
                          className="font-semibold text-[#2563EB] hover:underline"
                        >
                          Add Diagnosis
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setRxForm((prev) => ({ ...prev, petName: pet.name }));
                            setActiveTab("prescriptions");
                          }}
                          className="font-semibold text-[#172554] hover:underline"
                        >
                          Write Rx
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {activeTab === "appointments" && (
            <div className="space-y-6">
              <div>
                <h1 className="text-2xl font-bold text-[#172554]">
                  Appointment Management
                </h1>
                <p className="text-sm text-[#64748B]">
                  Appointments booked by adopters sync here automatically—confirm, reschedule, complete, or cancel visits.
                </p>
              </div>

              <DataTable
                searchPlaceholder="Search appointments by pet, owner, or reason..."
                data={appointments}
                columns={[
                  {
                    key: "petName",
                    header: "Pet",
                    render: (r) => (
                      <span className="font-semibold text-[#172554]">
                        {r.petName}
                      </span>
                    ),
                  },
                  {
                    key: "ownerName",
                    header: "Adopter / Owner",
                    render: (r) => r.ownerName || r.adopterName || "Adopter",
                  },
                  {
                    key: "schedule",
                    header: "Date & Slot",
                    render: (r) => `${r.date} • ${r.slot || "11:00 AM"}`,
                  },
                  {
                    key: "reason",
                    header: "Reason",
                    render: (r) => r.reason || "Checkup",
                  },
                  {
                    key: "status",
                    header: "Status",
                    render: (r) => <StatusBadge status={r.status || "CONFIRMED"} />,
                  },
                  {
                    key: "actions",
                    header: "Actions",
                    render: (r) => (
                      <div className="flex flex-wrap items-center gap-2">
                        {r.status !== "CONFIRMED" && r.status !== "COMPLETED" && (
                          <button
                            type="button"
                            onClick={() =>
                              handleAppointmentStatus(r, "CONFIRMED")
                            }
                            className="text-xs font-semibold text-emerald-700 hover:underline"
                          >
                            Confirm
                          </button>
                        )}
                        {r.status !== "COMPLETED" && r.status !== "CANCELLED" && (
                          <>
                            <button
                              type="button"
                              onClick={() =>
                                handleAppointmentStatus(r, "COMPLETED")
                              }
                              className="text-xs font-semibold text-[#2563EB] hover:underline"
                            >
                              Complete
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setReschedulingApt(r);
                                setRescheduleForm({
                                  date: r.date,
                                  slot: r.slot || "11:00 AM",
                                });
                              }}
                              className="text-xs font-semibold text-slate-700 hover:underline"
                            >
                              Reschedule
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                handleAppointmentStatus(r, "CANCELLED")
                              }
                              className="text-xs font-semibold text-[#EF4444] hover:underline"
                            >
                              Cancel
                            </button>
                          </>
                        )}
                      </div>
                    ),
                  },
                ]}
              />
            </div>
          )}

          {activeTab === "medical-records" && (
            <div className="space-y-6">
              <div>
                <h1 className="text-2xl font-bold text-[#172554]">
                  Medical Records &amp; Diagnosis
                </h1>
                <p className="text-sm text-[#64748B]">
                  Log clinical examinations, vitals, diagnoses, and treatment plans.
                </p>
              </div>

              <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
                <form
                  onSubmit={handleAddMedicalRecord}
                  className="pc-card p-5 space-y-3.5"
                >
                  <h2 className="text-base font-semibold text-[#172554]">
                    Add Diagnosis Entry
                  </h2>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Pet Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={medForm.petName}
                      onChange={(e) =>
                        setMedForm({ ...medForm, petName: e.target.value })
                      }
                      className="pc-input"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Diagnosis &amp; Findings *
                    </label>
                    <textarea
                      rows={2}
                      required
                      value={medForm.diagnosis}
                      onChange={(e) =>
                        setMedForm({ ...medForm, diagnosis: e.target.value })
                      }
                      placeholder="Clinical evaluation & diagnosis..."
                      className="pc-input"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Vitals
                    </label>
                    <input
                      type="text"
                      value={medForm.vitals}
                      onChange={(e) =>
                        setMedForm({ ...medForm, vitals: e.target.value })
                      }
                      className="pc-input"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Treatment Plan
                    </label>
                    <input
                      type="text"
                      value={medForm.treatmentPlan}
                      onChange={(e) =>
                        setMedForm({
                          ...medForm,
                          treatmentPlan: e.target.value,
                        })
                      }
                      className="pc-input"
                    />
                  </div>
                  <button
                    type="submit"
                    className="pc-btn-primary w-full py-2 text-sm"
                  >
                    Save Medical Record
                  </button>
                </form>

                <div className="lg:col-span-2 space-y-3">
                  {medicalRecords.map((rec) => (
                    <div key={rec.id} className="pc-card p-5 space-y-1.5">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-[#2563EB]">
                          {rec.id} • {rec.petName}
                        </span>
                        <span className="text-xs text-[#64748B]">
                          {rec.date}
                        </span>
                      </div>
                      <h3 className="text-sm font-bold text-[#172554]">
                        {rec.diagnosis}
                      </h3>
                      <p className="text-xs text-[#64748B]">
                        <strong>Vitals:</strong> {rec.vitals} •{" "}
                        <strong>Plan:</strong> {rec.treatmentPlan}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {activeTab === "prescriptions" && (
            <div className="space-y-6">
              <div>
                <h1 className="text-2xl font-bold text-[#172554]">
                  Digital Prescriptions
                </h1>
                <p className="text-sm text-[#64748B]">
                  Create and review medication prescriptions for patient recovery.
                </p>
              </div>

              <form
                onSubmit={handleGeneratePrescription}
                className="pc-card p-5 grid grid-cols-1 gap-4 md:grid-cols-3"
              >
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Pet Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={rxForm.petName}
                    onChange={(e) =>
                      setRxForm({ ...rxForm, petName: e.target.value })
                    }
                    placeholder="e.g., Buddy"
                    className="pc-input"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Medicine Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={rxForm.medicineName}
                    onChange={(e) =>
                      setRxForm({ ...rxForm, medicineName: e.target.value })
                    }
                    placeholder="e.g., Amoxicillin"
                    className="pc-input"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Dosage
                  </label>
                  <input
                    type="text"
                    value={rxForm.dosage}
                    onChange={(e) =>
                      setRxForm({ ...rxForm, dosage: e.target.value })
                    }
                    placeholder="e.g., 250 mg"
                    className="pc-input"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Frequency
                  </label>
                  <input
                    type="text"
                    value={rxForm.frequency}
                    onChange={(e) =>
                      setRxForm({ ...rxForm, frequency: e.target.value })
                    }
                    className="pc-input"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Duration
                  </label>
                  <input
                    type="text"
                    value={rxForm.duration}
                    onChange={(e) =>
                      setRxForm({ ...rxForm, duration: e.target.value })
                    }
                    className="pc-input"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Instructions
                  </label>
                  <input
                    type="text"
                    value={rxForm.instructions}
                    onChange={(e) =>
                      setRxForm({ ...rxForm, instructions: e.target.value })
                    }
                    className="pc-input"
                  />
                </div>
                <div className="md:col-span-3">
                  <button
                    type="submit"
                    className="pc-btn-primary px-5 py-2 text-sm"
                  >
                    Generate Prescription
                  </button>
                </div>
              </form>

              <DataTable
                searchPlaceholder="Search prescriptions by pet or medicine..."
                data={prescriptions}
                columns={[
                  { key: "id", header: "Rx ID" },
                  {
                    key: "petName",
                    header: "Pet",
                    render: (r) => (
                      <span className="font-semibold text-[#172554]">
                        {r.petName}
                      </span>
                    ),
                  },
                  { key: "medicineName", header: "Medicine" },
                  {
                    key: "regimen",
                    header: "Dosage & Schedule",
                    render: (r) =>
                      `${r.dosage || "As directed"} • ${r.frequency} (${
                        r.duration
                      })`,
                  },
                  {
                    key: "download",
                    header: "Export",
                    render: (r) => (
                      <button
                        type="button"
                        onClick={() => handleDownloadPrescription(r)}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-[#2563EB] hover:underline"
                      >
                        <Download className="h-3.5 w-3.5" />
                        <span>Download</span>
                      </button>
                    ),
                  },
                ]}
              />
            </div>
          )}

          {activeTab === "vaccinations" && (
            <div className="space-y-6">
              <div>
                <h1 className="text-2xl font-bold text-[#172554]">
                  Vaccination Management
                </h1>
                <p className="text-sm text-[#64748B]">
                  Track administered vaccines and upcoming booster schedules.
                </p>
              </div>

              <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
                <form
                  onSubmit={handleAddVaccination}
                  className="pc-card p-5 space-y-3.5"
                >
                  <h2 className="text-base font-semibold text-[#172554]">
                    Log Vaccination
                  </h2>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Pet Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={vacForm.petName}
                      onChange={(e) =>
                        setVacForm({ ...vacForm, petName: e.target.value })
                      }
                      className="pc-input"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Vaccine Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={vacForm.vaccineName}
                      onChange={(e) =>
                        setVacForm({ ...vacForm, vaccineName: e.target.value })
                      }
                      placeholder="e.g., DHPPiL Booster"
                      className="pc-input"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1">
                        Given Date
                      </label>
                      <input
                        type="date"
                        value={vacForm.administeredDate}
                        onChange={(e) =>
                          setVacForm({
                            ...vacForm,
                            administeredDate: e.target.value,
                          })
                        }
                        className="pc-input"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1">
                        Next Due
                      </label>
                      <input
                        type="date"
                        value={vacForm.nextDueDate}
                        onChange={(e) =>
                          setVacForm({
                            ...vacForm,
                            nextDueDate: e.target.value,
                          })
                        }
                        className="pc-input"
                      />
                    </div>
                  </div>
                  <button
                    type="submit"
                    className="pc-btn-primary w-full py-2 text-sm"
                  >
                    Save Vaccination
                  </button>
                </form>

                <div className="lg:col-span-2">
                  <DataTable
                    searchPlaceholder="Search vaccine records..."
                    data={vaccinations}
                    columns={[
                      {
                        key: "petName",
                        header: "Pet",
                        render: (r) => (
                          <span className="font-semibold text-[#172554]">
                            {r.petName}
                          </span>
                        ),
                      },
                      { key: "vaccineName", header: "Vaccine" },
                      { key: "administeredDate", header: "Given" },
                      { key: "nextDueDate", header: "Next Due" },
                      {
                        key: "status",
                        header: "Status",
                        render: (r) => <StatusBadge status={r.status} />,
                      },
                    ]}
                  />
                </div>
              </div>
            </div>
          )}

          {activeTab === "certificates" && (
            <div className="space-y-6">
              <div>
                <h1 className="text-2xl font-bold text-[#172554]">
                  Veterinary Health Certificates
                </h1>
                <p className="text-sm text-[#64748B]">
                  Issue fitness-to-travel, wellness, and immunization certificates.
                </p>
              </div>

              <form
                onSubmit={handleIssueHealthCertificate}
                className="pc-card p-5 grid grid-cols-1 gap-4 md:grid-cols-3 items-end"
              >
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Pet Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={certForm.petName}
                    onChange={(e) =>
                      setCertForm({ ...certForm, petName: e.target.value })
                    }
                    className="pc-input"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Guardian Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={certForm.ownerName}
                    onChange={(e) =>
                      setCertForm({ ...certForm, ownerName: e.target.value })
                    }
                    className="pc-input"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Certificate Type
                  </label>
                  <input
                    type="text"
                    value={certForm.certificateType}
                    onChange={(e) =>
                      setCertForm({
                        ...certForm,
                        certificateType: e.target.value,
                      })
                    }
                    className="pc-input"
                  />
                </div>
                <div className="md:col-span-2">
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Clinical Remarks
                  </label>
                  <input
                    type="text"
                    value={certForm.notes}
                    onChange={(e) =>
                      setCertForm({ ...certForm, notes: e.target.value })
                    }
                    className="pc-input"
                  />
                </div>
                <div>
                  <button
                    type="submit"
                    className="pc-btn-primary w-full py-2 text-sm"
                  >
                    Issue Health Certificate
                  </button>
                </div>
              </form>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {certificates.map((c) => (
                  <div key={c.id} className="pc-card p-5 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-[#2563EB]">
                        {c.id}
                      </span>
                      <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700">
                        Certified Fit
                      </span>
                    </div>
                    <h3 className="text-base font-bold text-[#172554]">
                      {c.petName} — {c.certificateType}
                    </h3>
                    <p className="text-xs text-[#64748B]">
                      Guardian: <strong>{c.ownerName}</strong> • Issued{" "}
                      {c.issuedDate}
                    </p>
                    <p className="text-xs text-slate-700">{c.notes}</p>
                    <div className="pt-2 flex gap-3">
                      <button
                        type="button"
                        onClick={() => window.print()}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-[#2563EB] hover:underline"
                      >
                        <Printer className="h-3.5 w-3.5" />
                        <span>Print</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === "follow-ups" && (
            <div className="space-y-6">
              <div>
                <h1 className="text-2xl font-bold text-[#172554]">
                  Follow-up Management
                </h1>
                <p className="text-sm text-[#64748B]">
                  Schedule and monitor post-visit recovery and checkup follow-ups.
                </p>
              </div>

              <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
                <form
                  onSubmit={handleAddFollowUp}
                  className="pc-card p-5 space-y-3.5"
                >
                  <h2 className="text-base font-semibold text-[#172554]">
                    Schedule Follow-Up
                  </h2>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Pet Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={followUpForm.petName}
                      onChange={(e) =>
                        setFollowUpForm({
                          ...followUpForm,
                          petName: e.target.value,
                        })
                      }
                      className="pc-input"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Follow-Up Date
                    </label>
                    <input
                      type="date"
                      value={followUpForm.followUpDate}
                      onChange={(e) =>
                        setFollowUpForm({
                          ...followUpForm,
                          followUpDate: e.target.value,
                        })
                      }
                      className="pc-input"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Purpose *
                    </label>
                    <input
                      type="text"
                      required
                      value={followUpForm.purpose}
                      onChange={(e) =>
                        setFollowUpForm({
                          ...followUpForm,
                          purpose: e.target.value,
                        })
                      }
                      className="pc-input"
                    />
                  </div>
                  <button
                    type="submit"
                    className="pc-btn-primary w-full py-2 text-sm"
                  >
                    Add Follow-Up
                  </button>
                </form>

                <div className="lg:col-span-2 space-y-3">
                  {followUps.map((fu) => (
                    <div
                      key={fu.id}
                      className="pc-card p-4 flex items-center justify-between gap-4"
                    >
                      <div>
                        <p className="text-sm font-bold text-[#172554]">
                          {fu.petName} — {fu.purpose}
                        </p>
                        <p className="text-xs text-[#64748B]">
                          Guardian: {fu.ownerName} • Date: {fu.followUpDate}
                        </p>
                      </div>
                      <StatusBadge status={fu.status} />
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {activeTab === "reports" && (
            <div className="space-y-6">
              <div>
                <h1 className="text-2xl font-bold text-[#172554]">
                  Reports &amp; Analytics
                </h1>
                <p className="text-sm text-[#64748B]">
                  Clinic patient volume, appointments, prescriptions, and immunization metrics.
                </p>
              </div>
              <div className="pc-card p-6">
                <div className="h-72 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={chartData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                      <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                      <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
                      <Tooltip />
                      <Bar dataKey="count" fill="#2563EB" radius={[6, 6, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>
          )}

          {activeTab === "notifications" && (
            <div className="space-y-6">
              <div className="rounded-2xl border border-slate-200 bg-white p-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h1 className="text-2xl font-bold text-[#172554]">
                    Notifications ({unreadCount} unread)
                  </h1>
                  <p className="text-sm text-[#64748B]">
                    Adopter appointment bookings and patient follow-up reminders.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setReadNotifIds(notifications.map((n) => n.id));
                    markRoleNotificationsRead("VET");
                    setCrossNotifications(getNotificationsForRole("VET"));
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
                            Clinic Alert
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
                              markRoleNotificationsRead("VET", n.id);
                              setCrossNotifications(
                                getNotificationsForRole("VET")
                              );
                            }}
                            className="inline-flex items-center gap-1 font-semibold text-slate-600 hover:text-[#172554]"
                          >
                            <Check className="h-3.5 w-3.5" />
                            <span>Mark Read</span>
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {activeTab === "profile" && (
            <div className="space-y-6">
              <div className="pc-card overflow-hidden">
                <div className="relative h-48 w-full bg-slate-900">
                  <img
                    src={VET_PHOTOS.CLINIC_BANNER}
                    alt="Veterinary care"
                    className="h-full w-full object-cover opacity-65"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-900/35 to-transparent p-6 flex flex-col justify-end text-white">
                    <div className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold w-fit mb-2">
                      <ShieldCheck className="h-3.5 w-3.5" />
                      <span>Licensed Veterinarian • {vetProfile.licenseNo}</span>
                    </div>
                    <h1 className="text-2xl font-bold">{vetProfile.fullName}</h1>
                    <p className="text-xs text-slate-200 max-w-2xl mt-1">
                      {vetProfile.bio}
                    </p>
                  </div>
                </div>

                <div className="p-6 grid grid-cols-1 gap-4 sm:grid-cols-3 text-xs border-b border-slate-100">
                  <div className="flex items-center gap-2 text-slate-700">
                    <Phone className="h-4 w-4 text-[#2563EB]" />
                    <span>{vetProfile.phone}</span>
                  </div>
                  <div className="flex items-center gap-2 text-slate-700">
                    <Mail className="h-4 w-4 text-[#2563EB]" />
                    <span>{vetProfile.email}</span>
                  </div>
                  <div className="flex items-center gap-2 text-slate-700">
                    <MapPin className="h-4 w-4 text-[#2563EB]" />
                    <span>{vetProfile.address}</span>
                  </div>
                </div>

                <form
                  onSubmit={handleSaveProfile}
                  className="p-6 grid grid-cols-1 gap-4 md:grid-cols-2"
                >
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Doctor Name
                    </label>
                    <input
                      type="text"
                      value={vetProfile.fullName}
                      onChange={(e) =>
                        setVetProfile({ ...vetProfile, fullName: e.target.value })
                      }
                      className="pc-input"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Clinic Name
                    </label>
                    <input
                      type="text"
                      value={vetProfile.clinicName}
                      onChange={(e) =>
                        setVetProfile({
                          ...vetProfile,
                          clinicName: e.target.value,
                        })
                      }
                      className="pc-input"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Specialization
                    </label>
                    <input
                      type="text"
                      value={vetProfile.specialization}
                      onChange={(e) =>
                        setVetProfile({
                          ...vetProfile,
                          specialization: e.target.value,
                        })
                      }
                      className="pc-input"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Clinic Address
                    </label>
                    <input
                      type="text"
                      value={vetProfile.address}
                      onChange={(e) =>
                        setVetProfile({ ...vetProfile, address: e.target.value })
                      }
                      className="pc-input"
                    />
                  </div>
                  <div className="md:col-span-2 flex justify-end">
                    <button
                      type="submit"
                      className="pc-btn-primary px-5 py-2 text-sm"
                    >
                      Save Profile
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}
        </>
      )}

      <Modal
        isOpen={Boolean(reschedulingApt)}
        onClose={() => setReschedulingApt(null)}
        title={`Reschedule Visit — ${reschedulingApt?.petName || ""}`}
      >
        <form onSubmit={handleRescheduleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              New Date *
            </label>
            <input
              type="date"
              required
              value={rescheduleForm.date}
              onChange={(e) =>
                setRescheduleForm({ ...rescheduleForm, date: e.target.value })
              }
              className="pc-input"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Time Slot
            </label>
            <select
              value={rescheduleForm.slot}
              onChange={(e) =>
                setRescheduleForm({ ...rescheduleForm, slot: e.target.value })
              }
              className="pc-input"
            >
              {slots.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setReschedulingApt(null)}
              className="rounded-lg border border-slate-300 px-4 py-2 text-xs font-medium"
            >
              Cancel
            </button>
            <button type="submit" className="pc-btn-primary px-4 py-2 text-xs">
              Save Schedule
            </button>
          </div>
        </form>
      </Modal>
    </DashboardLayout>
  );
}