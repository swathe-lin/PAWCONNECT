import React, { useEffect, useMemo, useState } from "react";
import {
  LayoutDashboard,
  PawPrint,
  FileCheck2,
  FolderKanban,
  LifeBuoy,
  Users,
  Award,
  BarChart3,
  Bell,
  Building2,
  Plus,
  CheckCircle2,
  AlertCircle,
  MapPin,
  Download,
  Sparkles,
  Maximize2,
  Crop,
  ShieldCheck,
  Printer,
  Check,
  XCircle,
  FileText,
  Phone,
  Mail,
  Globe,
  Clock,
  Send,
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
import PawCertificateCard from "../../components/PawCertificateCard";
import {
  petsAPI,
  adoptionsAPI,
  rescuesAPI,
  certificatesAPI,
} from "../../services/api";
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
  { id: "pets", label: "Pet Management", icon: PawPrint },
  { id: "applications", label: "Adoption Applications", icon: FileCheck2 },
  { id: "documents", label: "Adoption Documents", icon: FolderKanban },
  { id: "rescues", label: "Rescue Management", icon: LifeBuoy },
  { id: "volunteers", label: "Volunteer Coordination", icon: Users },
  { id: "certificates", label: "Adoption Certificates", icon: Award },
  { id: "reports", label: "Shelter Reports", icon: BarChart3 },
  { id: "notifications", label: "Notifications", icon: Bell },
  { id: "profile", label: "Organization Profile", icon: Building2 },
];

const SHELTER_IMAGES = {
  GOLDEN_RETRIEVER:
    "https://images.unsplash.com/photo-1633722715463-d30f4f325e24?auto=format&fit=crop&w=900&q=80",
  INDIE:
    "https://images.unsplash.com/photo-1587300003388-59208cc962cb?auto=format&fit=crop&w=900&q=80",
  PERSIAN:
    "https://images.unsplash.com/photo-1518791841217-8f162f1e1131?auto=format&fit=crop&w=900&q=80",
  DOODLE:
    "https://images.unsplash.com/photo-1591769225440-811ad7d6eab3?auto=format&fit=crop&w=900&q=80",
  RESCUE_PUP:
    "https://images.unsplash.com/photo-1548199973-03cce0bbc87b?auto=format&fit=crop&w=900&q=80",
  SHELTER_BANNER:
    "https://images.unsplash.com/photo-1601758228041-f3b2795255f1?auto=format&fit=crop&w=1200&q=80",
};

const INITIAL_SHELTER_PETS = [
  {
    id: 1,
    name: "Buddy",
    species: "DOG",
    breed: "Golden Retriever",
    age: 2,
    gender: "MALE",
    location: "Nanganallur, Chennai",
    status: "AVAILABLE",
    photoUrl: SHELTER_IMAGES.GOLDEN_RETRIEVER,
    vaccinationNotes: "Rabies, DHPPiL & Dewormed",
    healthNotes: "Active, friendly, and vet-cleared.",
  },
  {
    id: 2,
    name: "Aiden",
    species: "DOG",
    breed: "Indie",
    age: 2,
    gender: "MALE",
    location: "Pallavaram, Chennai",
    status: "AVAILABLE",
    photoUrl: SHELTER_IMAGES.INDIE,
    vaccinationNotes: "Anti-Rabies & Core Canine Vaccines Complete",
    healthNotes: "Alert, loyal, and healthy.",
  },
  {
    id: 3,
    name: "Luna",
    species: "CAT",
    breed: "Persian",
    age: 2,
    gender: "FEMALE",
    location: "Velachery, Chennai",
    status: "AVAILABLE",
    photoUrl: SHELTER_IMAGES.PERSIAN,
    vaccinationNotes: "FVRCP & Rabies complete",
    healthNotes: "Calm indoor companion.",
  },
];

const INITIAL_APPLICATIONS = [
  {
    id: "APP-2041",
    petName: "Buddy",
    species: "DOG",
    breed: "Golden Retriever",
    applicantName: "Anurag",
    applicantEmail: "anurag@pawconnect.org",
    submittedDate: "2026-12-08",
    status: "PENDING",
    housingType: "Apartment (Pet-Friendly)",
    notes: "Spacious home with daily morning and evening walk schedule.",
    photoUrl: SHELTER_IMAGES.GOLDEN_RETRIEVER,
    documents: [
      {
        id: "DOC-101",
        name: "anurag-id-proof.pdf",
        type: "Address & ID Proof",
        status: "PENDING",
        uploadedAt: "2026-12-08",
      },
      {
        id: "DOC-102",
        name: "home-balcony-safety.jpg",
        type: "Home Environment Photo",
        status: "PENDING",
        uploadedAt: "2026-12-08",
      },
    ],
  },
  {
    id: "APP-2042",
    petName: "Luna",
    species: "CAT",
    breed: "Persian",
    applicantName: "Kavya Nair",
    applicantEmail: "kavya.nair@pawconnect.org",
    submittedDate: "2026-12-09",
    status: "APPROVED",
    housingType: "Apartment (Balcony Netted)",
    notes: "Experienced cat owner with dedicated indoor lounge.",
    photoUrl: SHELTER_IMAGES.PERSIAN,
    documents: [
      {
        id: "DOC-103",
        name: "kavya-aadhaar-verification.pdf",
        type: "Address & ID Proof",
        status: "VERIFIED",
        uploadedAt: "2026-12-09",
      },
    ],
  },
];

const INITIAL_RESCUES = [
  {
    id: 1,
    summary: "Injured stray puppy near bus stop",
    condition: "Minor paw wound; stabilized & hydrated",
    location: "Velachery Main Road, Chennai",
    status: "REPORTED",
    assignedTo: "",
    photoUrl: SHELTER_IMAGES.RESCUE_PUP,
  },
];

const INITIAL_VOLUNTEERS = [
  {
    id: "vol-1",
    name: "Karthik Nair",
    email: "karthik.volunteer@pawconnect.org",
    availability: "Available — Weekdays & Evenings",
    area: "South Chennai",
  },
  {
    id: "vol-2",
    name: "Divya Sundaram",
    email: "divya.rescue@pawconnect.org",
    availability: "Available — All Days",
    area: "Central & Coastal",
  },
];

const INITIAL_CERTIFICATES = [
  {
    id: "PC-2026-1187",
    certificateNumber: "PC-2026-1187",
    title: "PawCert Official Adoption Certificate — Luna",
    type: "ADOPTION_CERTIFICATE",
    petName: "Luna",
    adopterName: "Kavya Nair",
    shelterName: "City Paw Shelter & Rescue",
    issuedBy: "City Paw Shelter & Rescue",
    issuedDate: "2026-12-11",
    notes: "Verified pet adoption & shelter placement certificate",
    status: "ISSUED",
  },
];

function sanitizeImageUrl(rawUrl, breed = "", species = "DOG") {
  const trimmed = String(rawUrl || "").trim();
  if (!trimmed) {
    if (String(breed).toLowerCase().includes("doodle")) return SHELTER_IMAGES.DOODLE;
    if (String(species).toUpperCase() === "CAT") return SHELTER_IMAGES.PERSIAN;
    return SHELTER_IMAGES.GOLDEN_RETRIEVER;
  }

  try {
    const parsed = new URL(trimmed);
    const imgUrlParam = parsed.searchParams.get("imgurl");
    if (imgUrlParam) {
      return decodeURIComponent(imgUrlParam);
    }
  } catch {
    // Not a full URL with query params
  }

  return trimmed;
}

function getFallbackPetImage(pet) {
  const breed = String(pet?.breed || "").toLowerCase();
  const species = String(pet?.species || "").toUpperCase();
  if (breed.includes("doodle") || breed.includes("poodle")) return SHELTER_IMAGES.DOODLE;
  if (breed.includes("indie")) return SHELTER_IMAGES.INDIE;
  if (species === "CAT") return SHELTER_IMAGES.PERSIAN;
  return SHELTER_IMAGES.GOLDEN_RETRIEVER;
}

export default function ShelterDashboard({ user, onLogout }) {
  const [activeTab, setActiveTab] = useState("overview");
  const [loading, setLoading] = useState(true);
  const [banner, setBanner] = useState(null);

  const [pets, setPets] = useState(INITIAL_SHELTER_PETS);
  const [applications, setApplications] = useState(() =>
    readSyncList(SYNC_KEYS.ADOPTIONS, INITIAL_APPLICATIONS)
  );
  const [rescues, setRescues] = useState(() =>
    readSyncList(SYNC_KEYS.RESCUES, INITIAL_RESCUES)
  );
  const [volunteers, setVolunteers] = useState(INITIAL_VOLUNTEERS);
  const [certificates, setCertificates] = useState(() =>
    readSyncList(SYNC_KEYS.CERTIFICATES, INITIAL_CERTIFICATES)
  );
  const [selectedCertId, setSelectedCertId] = useState(() => {
    const initialCerts = readSyncList(SYNC_KEYS.CERTIFICATES, INITIAL_CERTIFICATES);
    return initialCerts[0]?.id || INITIAL_CERTIFICATES[0].id;
  });
  const [crossNotifications, setCrossNotifications] = useState(() =>
    getNotificationsForRole("SHELTER")
  );
  const [fullViewMap, setFullViewMap] = useState({});
  const [docSearch, setDocSearch] = useState("");
  const [docStatusFilter, setDocStatusFilter] = useState("ALL");

  // Pet modal state
  const [petModalOpen, setPetModalOpen] = useState(false);
  const [editingPet, setEditingPet] = useState(null);
  const [petForm, setPetForm] = useState({
    name: "",
    species: "DOG",
    breed: "",
    age: "",
    gender: "MALE",
    location: "Nanganallur, Chennai",
    status: "AVAILABLE",
    photoUrl: "",
    vaccinationNotes: "",
    healthNotes: "",
  });

  // Rescue modal state
  const [rescueModalOpen, setRescueModalOpen] = useState(false);
  const [editingRescue, setEditingRescue] = useState(null);
  const [rescueForm, setRescueForm] = useState({
    summary: "",
    condition: "",
    location: "Chennai",
    status: "REPORTED",
    assignedTo: "",
  });

  // Volunteer form state
  const [volForm, setVolForm] = useState({
    name: "",
    email: "",
    availability: "Available — Flexible",
    area: "",
  });
  const [assignInputs, setAssignInputs] = useState({});

  // Certificate form state
  const [certForm, setCertForm] = useState({
    petName: "Buddy",
    adopterName: "Anurag",
    shelterName: user?.organizationName || "City Paw Shelter & Rescue",
    issuedDate: new Date().toISOString().slice(0, 10),
  });
  const [issuingCert, setIssuingCert] = useState(false);

  // Notifications read state
  const [readIds, setReadIds] = useState([]);

  // Organization Profile state
  const [orgProfile, setOrgProfile] = useState({
    organizationName: user?.organizationName || "City Paw Shelter & Rescue",
    regNumber: "TN-NGO-2026-4812",
    phone: "+91 44 2245 8910",
    email: user?.email || "contact@citypawshelter.org",
    address: "No. 18, 3rd Main Road, Nanganallur, Chennai 600061",
    operatingHours: "Mon–Sun: 08:00 AM – 07:00 PM",
    about:
      "Dedicated to ethical pet adoption, street rescue triage, emergency veterinary care, and verified PawCert adoption documentation across Chennai.",
  });

  // Keep Shelter synced with shared localStorage updates from Adopter & Volunteer
  useEffect(() => {
    const refreshSyncedStores = () => {
      setApplications(readSyncList(SYNC_KEYS.ADOPTIONS, INITIAL_APPLICATIONS));
      setRescues(readSyncList(SYNC_KEYS.RESCUES, INITIAL_RESCUES));
      const syncedCerts = readSyncList(SYNC_KEYS.CERTIFICATES, INITIAL_CERTIFICATES);
      if (syncedCerts.length > 0) {
        setCertificates(syncedCerts);
      }
      setCrossNotifications(getNotificationsForRole("SHELTER"));
    };

    refreshSyncedStores();
    window.addEventListener("storage", refreshSyncedStores);
    window.addEventListener("pawconnect-sync", refreshSyncedStores);
    return () => {
      window.removeEventListener("storage", refreshSyncedStores);
      window.removeEventListener("pawconnect-sync", refreshSyncedStores);
    };
  }, []);

  useEffect(() => {
    let active = true;
    async function loadShelterData() {
      setLoading(true);
      try {
        const [petsRes, appsRes, rescuesRes, certsRes] =
          await Promise.allSettled([
            petsAPI.list(),
            adoptionsAPI.list(),
            rescuesAPI.list(),
            certificatesAPI.list(),
          ]);

        if (!active) return;

        if (petsRes.status === "fulfilled") {
          const list = Array.isArray(petsRes.value.data)
            ? petsRes.value.data
            : petsRes.value.data?.content || [];
          if (list.length > 0) {
            setPets(
              list.map((p, idx) => ({
                ...p,
                location:
                  p.location ||
                  INITIAL_SHELTER_PETS[idx % INITIAL_SHELTER_PETS.length]
                    .location,
                photoUrl: sanitizeImageUrl(
                  p.photoUrl || p.imageUrl,
                  p.breed,
                  p.species
                ),
              }))
            );
          }
        }

        if (appsRes.status === "fulfilled") {
          const list = Array.isArray(appsRes.value.data)
            ? appsRes.value.data
            : appsRes.value.data?.content || [];
          const existingShared = readSyncList(SYNC_KEYS.ADOPTIONS, []);
          if (existingShared.length > 0) {
            setApplications(existingShared);
          } else if (list.length > 0) {
            const mapped = list.map((a) => ({
              ...a,
              applicantName: a.applicantName || a.adopterName || "Anurag",
              photoUrl: a.photoUrl || SHELTER_IMAGES.GOLDEN_RETRIEVER,
              documents: Array.isArray(a.documents)
                ? a.documents
                : [
                    {
                      id: `DOC-${a.id}`,
                      name: "adopter-id-verification.pdf",
                      type: "Address & ID Proof",
                      status: "PENDING",
                      uploadedAt: "2026-12-10",
                    },
                  ],
            }));
            setApplications(mapped);
            writeSyncList(SYNC_KEYS.ADOPTIONS, mapped);
          }
        }

        if (rescuesRes.status === "fulfilled") {
          const list = Array.isArray(rescuesRes.value.data)
            ? rescuesRes.value.data
            : rescuesRes.value.data?.content || [];
          const existingRescues = readSyncList(SYNC_KEYS.RESCUES, []);
          if (existingRescues.length > 0) {
            setRescues(existingRescues);
          } else if (list.length > 0) {
            const mappedRescues = list.map((r) => ({
              ...r,
              location: r.location || "Velachery Main Road, Chennai",
              photoUrl: r.photoUrl || SHELTER_IMAGES.RESCUE_PUP,
            }));
            setRescues(mappedRescues);
            writeSyncList(SYNC_KEYS.RESCUES, mappedRescues);
          }
        }

        if (certsRes.status === "fulfilled") {
          const list = Array.isArray(certsRes.value.data)
            ? certsRes.value.data
            : certsRes.value.data?.content || [];
          const existingCerts = readSyncList(SYNC_KEYS.CERTIFICATES, []);
          const mergedCerts =
            existingCerts.length > 0
              ? existingCerts
              : list.length > 0
              ? list
              : INITIAL_CERTIFICATES;
          setCertificates(mergedCerts);
          writeSyncList(SYNC_KEYS.CERTIFICATES, mergedCerts);
          if (mergedCerts[0]?.id) setSelectedCertId(mergedCerts[0].id);
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    loadShelterData();
    return () => {
      active = false;
    };
  }, []);

  const availablePetsCount = useMemo(
    () =>
      pets.filter(
        (p) =>
          String(p.status || p.adoptionStatus || "AVAILABLE").toUpperCase() ===
          "AVAILABLE"
      ).length,
    [pets]
  );

  const pendingAppsCount = useMemo(
    () =>
      applications.filter((a) =>
        ["PENDING", "IN_REVIEW", "UNDER_REVIEW"].includes(
          String(a.status || "").toUpperCase()
        )
      ).length,
    [applications]
  );

  const completedAdoptionsCount = useMemo(
    () =>
      applications.filter(
        (a) => String(a.status || "").toUpperCase() === "APPROVED"
      ).length,
    [applications]
  );

  const activeRescuesCount = useMemo(
    () =>
      rescues.filter(
        (r) =>
          !["RESOLVED", "COMPLETED", "CLOSED"].includes(
            String(r.status || "").toUpperCase()
          )
      ).length,
    [rescues]
  );

  const completedRescuesCount = useMemo(
    () =>
      rescues.filter((r) =>
        ["RESOLVED", "COMPLETED", "CLOSED"].includes(
          String(r.status || "").toUpperCase()
        )
      ).length,
    [rescues]
  );

  const chartData = useMemo(
    () => [
      { name: "Pets", count: pets.length },
      { name: "Applications", count: applications.length },
      { name: "Active Rescues", count: activeRescuesCount },
      { name: "Completed Rescues", count: completedRescuesCount },
      { name: "Certificates", count: certificates.length },
    ],
    [
      pets.length,
      applications.length,
      activeRescuesCount,
      completedRescuesCount,
      certificates.length,
    ]
  );

  const notifications = useMemo(() => {
    const list = [];
    crossNotifications.forEach((cn) => {
      list.push({
        id: cn.id,
        category: cn.category || "Sync",
        title: cn.title,
        detail: `${cn.detail} (${cn.createdAt})`,
        tab: cn.tab || "overview",
      });
    });
    applications.forEach((app) => {
      list.push({
        id: `notif-app-${app.id}`,
        category: "Adoption",
        title: `Application ${app.id}: ${app.applicantName || "Adopter"} → ${
          app.petName
        }`,
        detail: `Status: ${app.status || "PENDING"} • ${
          app.submittedDate || "2026-12-08"
        }`,
        tab: "applications",
      });
    });
    rescues.forEach((r) => {
      list.push({
        id: `notif-rescue-${r.id}`,
        category: "Rescue",
        title: `Rescue Case #${r.id}: ${r.summary}`,
        detail: `${r.location || "Chennai"} • ${
          r.assignedTo ? `Assigned to ${r.assignedTo}` : "Awaiting volunteer"
        }`,
        tab: "rescues",
      });
    });
    certificates.forEach((c) => {
      list.push({
        id: `notif-cert-${c.id}`,
        category: "PawCert",
        title: `Certificate ${c.certificateNumber || c.id} sent to ${
          c.adopterName
        }`,
        detail: `Pet: ${c.petName} • Issued ${c.issuedDate}`,
        tab: "certificates",
      });
    });
    return list;
  }, [crossNotifications, applications, rescues, certificates]);

  const unreadNotificationsCount = useMemo(
    () => notifications.filter((n) => !readIds.includes(n.id)).length,
    [notifications, readIds]
  );

  const activeCertificate = useMemo(
    () =>
      certificates.find((c) => c.id === selectedCertId) ||
      certificates[0] ||
      INITIAL_CERTIFICATES[0],
    [certificates, selectedCertId]
  );

  const filteredApplicationsForDocs = useMemo(() => {
    return applications.filter((app) => {
      const q = docSearch.trim().toLowerCase();
      if (q) {
        const match = [
          app.id,
          app.petName,
          app.applicantName,
          ...(app.documents || []).map((d) => d.name),
        ]
          .filter(Boolean)
          .some((v) => String(v).toLowerCase().includes(q));
        if (!match) return false;
      }
      if (
        docStatusFilter !== "ALL" &&
        String(app.status || "").toUpperCase() !== docStatusFilter
      ) {
        return false;
      }
      return true;
    });
  }, [applications, docSearch, docStatusFilter]);

  const openCreatePet = () => {
    setEditingPet(null);
    setPetForm({
      name: "",
      species: "DOG",
      breed: "",
      age: "1",
      gender: "MALE",
      location: "Nanganallur, Chennai",
      status: "AVAILABLE",
      photoUrl: "",
      vaccinationNotes: "Rabies & DHPPiL up to date",
      healthNotes: "Healthy and ready for adoption.",
    });
    setPetModalOpen(true);
  };

  const openEditPet = (pet) => {
    setEditingPet(pet);
    setPetForm({
      name: pet.name || "",
      species: pet.species || "DOG",
      breed: pet.breed || "",
      age: pet.age ?? "",
      gender: pet.gender || "MALE",
      location: pet.location || "Chennai",
      status: pet.status || pet.adoptionStatus || "AVAILABLE",
      photoUrl: pet.photoUrl || pet.imageUrl || "",
      vaccinationNotes: pet.vaccinationNotes || "",
      healthNotes: pet.healthNotes || "",
    });
    setPetModalOpen(true);
  };

  const handleSavePet = async (e) => {
    e.preventDefault();
    if (!petForm.name.trim()) return;
    const cleanedPhotoUrl = sanitizeImageUrl(
      petForm.photoUrl,
      petForm.breed,
      petForm.species
    );
    const payload = {
      ...petForm,
      age: petForm.age === "" ? null : Number(petForm.age),
      photoUrl: cleanedPhotoUrl,
      imageUrl: cleanedPhotoUrl,
    };

    try {
      if (editingPet) {
        const res = await petsAPI.update(editingPet.id, payload);
        setPets((prev) =>
          prev.map((p) =>
            p.id === editingPet.id
              ? { ...p, ...res.data, ...payload, photoUrl: cleanedPhotoUrl }
              : p
          )
        );
        setBanner({ type: "success", text: `Updated ${payload.name}.` });
      } else {
        const res = await petsAPI.create(payload);
        setPets((prev) => [
          {
            id: Date.now(),
            ...res.data,
            ...payload,
            photoUrl: cleanedPhotoUrl,
          },
          ...prev,
        ]);
        setBanner({
          type: "success",
          text: `Registered ${payload.name} in shelter catalog.`,
        });
      }
    } catch {
      if (editingPet) {
        setPets((prev) =>
          prev.map((p) =>
            p.id === editingPet.id ? { ...p, ...payload } : p
          )
        );
      } else {
        setPets((prev) => [{ id: Date.now(), ...payload }, ...prev]);
      }
      setBanner({
        type: "success",
        text: `${editingPet ? "Updated" : "Registered"} ${payload.name}.`,
      });
    } finally {
      setPetModalOpen(false);
    }
  };

  const handleVerifyDocument = (appId, docId, nextDocStatus) => {
    const targetApp = applications.find((a) => a.id === appId);
    const updatedApps = applications.map((app) =>
      app.id === appId
        ? {
            ...app,
            documents: (app.documents || []).map((d) =>
              d.id === docId
                ? {
                    ...d,
                    status: nextDocStatus,
                    verified: nextDocStatus === "VERIFIED",
                  }
                : d
            ),
          }
        : app
    );
    setApplications(updatedApps);
    writeSyncList(SYNC_KEYS.ADOPTIONS, updatedApps);

    pushCrossNotification({
      targetRole: "ADOPTER",
      title: `PawDoc ${nextDocStatus} (${appId})`,
      detail: `${orgProfile.organizationName} marked document ${docId} as ${nextDocStatus} for ${targetApp?.petName || "pet"}`,
      tab: "applications",
      category: "PawDocs",
    });

    setBanner({
      type: "success",
      text: `Document ${docId} marked as ${nextDocStatus} & synced to adopter.`,
    });
  };

  const issueCertificateRecord = async ({
    petName,
    adopterName,
    shelterName,
    issuedDate,
  }) => {
    const certCode = `PC-2026-${Math.floor(1200 + Math.random() * 8799)}`;
    const cleanPet = petName.trim();
    const cleanAdopter = adopterName.trim();
    const cleanShelter = shelterName || orgProfile.organizationName;
    const cleanDate = issuedDate || new Date().toISOString().slice(0, 10);

    const newCert = {
      id: certCode,
      certificateNumber: certCode,
      title: `PawCert Official Adoption Certificate — ${cleanPet}`,
      type: "ADOPTION_CERTIFICATE",
      petName: cleanPet,
      adopterName: cleanAdopter,
      shelterName: cleanShelter,
      issuedBy: cleanShelter,
      issuedDate: cleanDate,
      notes: `Issued to ${cleanAdopter} by ${cleanShelter} on ${cleanDate}`,
      status: "ISSUED",
    };

    let saved = newCert;
    try {
      const res = await certificatesAPI.create(newCert);
      saved = { ...newCert, ...(res?.data || {}) };
    } catch {
      saved = newCert;
    }

    const latestCerts = readSyncList(SYNC_KEYS.CERTIFICATES, certificates);
    const updatedCerts = [saved, ...latestCerts];
    setCertificates(updatedCerts);
    writeSyncList(SYNC_KEYS.CERTIFICATES, updatedCerts);
    setSelectedCertId(saved.id);

    pushCrossNotification({
      targetRole: "ADOPTER",
      title: `PawCert Issued (${saved.certificateNumber}) — ${cleanPet}`,
      detail: `${cleanShelter} issued official adoption certificate to ${cleanAdopter} for ${cleanPet}`,
      tab: "certificates",
      category: "PawCert",
    });

    return saved;
  };

  const handleApplicationDecision = async (app, nextStatus, alsoSendCert = false) => {
    try {
      await adoptionsAPI.updateStatus(app.id, { status: nextStatus });
    } catch {
      // Keep UI state updated
    }

    const updatedApps = applications.map((a) =>
      a.id === app.id
        ? {
            ...a,
            status: nextStatus,
            documents:
              nextStatus === "APPROVED"
                ? (a.documents || []).map((d) => ({
                    ...d,
                    status: "VERIFIED",
                    verified: true,
                  }))
                : a.documents,
          }
        : a
    );
    setApplications(updatedApps);
    writeSyncList(SYNC_KEYS.ADOPTIONS, updatedApps);

    if (nextStatus === "APPROVED") {
      setPets((prev) =>
        prev.map((p) =>
          String(p.name || "").toLowerCase() ===
          String(app.petName || "").toLowerCase()
            ? { ...p, status: "ADOPTED" }
            : p
        )
      );
      setCertForm((prev) => ({
        ...prev,
        petName: app.petName || prev.petName,
        adopterName: app.applicantName || app.adopterName || prev.adopterName,
      }));
    }

    pushCrossNotification({
      targetRole: "ADOPTER",
      title: `Adoption ${nextStatus} (${app.id}) — ${app.petName}`,
      detail: `${orgProfile.organizationName} marked your application for ${app.petName} as ${nextStatus}`,
      tab: "applications",
      category: "Adoption",
    });

    if (alsoSendCert) {
      const cert = await issueCertificateRecord({
        petName: app.petName,
        adopterName: app.applicantName || app.adopterName || "Adopter",
        shelterName: orgProfile.organizationName,
        issuedDate: new Date().toISOString().slice(0, 10),
      });
      setBanner({
        type: "success",
        text: `Approved ${app.id} and sent PawCert ${cert.certificateNumber} to ${
          app.applicantName || app.adopterName || "Adopter"
        }!`,
      });
      setActiveTab("certificates");
    } else {
      setBanner({
        type: "success",
        text: `Application ${app.id} marked as ${nextStatus} & synced to adopter.`,
      });
    }
  };

  const openCreateRescue = () => {
    setEditingRescue(null);
    setRescueForm({
      summary: "",
      condition: "",
      location: "Chennai",
      status: "REPORTED",
      assignedTo: "",
    });
    setRescueModalOpen(true);
  };

  const openEditRescue = (rescue) => {
    setEditingRescue(rescue);
    setRescueForm({
      summary: rescue.summary || "",
      condition: rescue.condition || "",
      location: rescue.location || "Chennai",
      status: rescue.status || "REPORTED",
      assignedTo: rescue.assignedTo || "",
    });
    setRescueModalOpen(true);
  };

  const handleSaveRescue = async (e) => {
    e.preventDefault();
    if (!rescueForm.summary.trim()) return;
    const payload = {
      ...rescueForm,
      photoUrl: SHELTER_IMAGES.RESCUE_PUP,
    };

    try {
      if (editingRescue) {
        const res = await rescuesAPI.update(editingRescue.id, payload);
        const updatedList = rescues.map((r) =>
          r.id === editingRescue.id ? { ...r, ...res.data, ...payload } : r
        );
        setRescues(updatedList);
        writeSyncList(SYNC_KEYS.RESCUES, updatedList);
        setBanner({
          type: "success",
          text: `Updated rescue case #${editingRescue.id}.`,
        });
      } else {
        const res = await rescuesAPI.create(payload);
        const created = { id: Date.now(), ...res.data, ...payload };
        const updatedList = [created, ...rescues];
        setRescues(updatedList);
        writeSyncList(SYNC_KEYS.RESCUES, updatedList);
        pushCrossNotification({
          targetRole: "VOLUNTEER",
          title: `New Rescue Case #${created.id}`,
          detail: `${created.summary} at ${created.location}`,
          tab: "rescues",
          category: "Rescue",
        });
        setBanner({ type: "success", text: "Logged new rescue case." });
      }
    } catch {
      if (editingRescue) {
        const updatedList = rescues.map((r) =>
          r.id === editingRescue.id ? { ...r, ...payload } : r
        );
        setRescues(updatedList);
        writeSyncList(SYNC_KEYS.RESCUES, updatedList);
      } else {
        const created = { id: Date.now(), ...payload };
        const updatedList = [created, ...rescues];
        setRescues(updatedList);
        writeSyncList(SYNC_KEYS.RESCUES, updatedList);
      }
      setBanner({ type: "success", text: "Saved rescue case." });
    } finally {
      setRescueModalOpen(false);
    }
  };

  const handleAddVolunteer = (e) => {
    e.preventDefault();
    if (!volForm.name.trim() || !volForm.email.trim()) return;
    setVolunteers((prev) => [
      { id: `vol-${Date.now()}`, ...volForm },
      ...prev,
    ]);
    setVolForm({
      name: "",
      email: "",
      availability: "Available — Flexible",
      area: "",
    });
    setBanner({ type: "success", text: "Added volunteer to roster." });
  };

  const handleAssignRescue = (rescueId) => {
    const assignee = (assignInputs[rescueId] || "").trim();
    if (!assignee) return;
    const targetCase = rescues.find((r) => r.id === rescueId);
    const updatedList = rescues.map((r) =>
      r.id === rescueId
        ? { ...r, assignedTo: assignee, status: "IN_PROGRESS" }
        : r
    );
    setRescues(updatedList);
    writeSyncList(SYNC_KEYS.RESCUES, updatedList);
    setAssignInputs((prev) => ({ ...prev, [rescueId]: "" }));

    pushCrossNotification({
      targetRole: "VOLUNTEER",
      title: `Assigned Rescue Case #${rescueId}`,
      detail: `${targetCase?.summary || "Rescue mission"} (${targetCase?.location || "Chennai"}) assigned to ${assignee}`,
      tab: "rescues",
      category: "Rescue",
    });

    setBanner({
      type: "success",
      text: `Assigned rescue case #${rescueId} to ${assignee}.`,
    });
  };

  const handleIssueCertificate = async (e) => {
    e.preventDefault();
    if (!certForm.petName.trim() || !certForm.adopterName.trim()) return;
    setIssuingCert(true);
    const saved = await issueCertificateRecord(certForm);
    setBanner({
      type: "success",
      text: `Issued & sent PawCert ${saved.certificateNumber} to ${saved.adopterName} for ${saved.petName}.`,
    });
    setIssuingCert(false);
  };

  const handleDownloadCertificateSummary = (cert) => {
    const content = [
      "PAWCONNECT — OFFICIAL PET ADOPTION CERTIFICATE",
      "==============================================",
      `Certificate ID: ${cert.certificateNumber || cert.id}`,
      `Pet Name: ${cert.petName}`,
      `Adopter Name: ${cert.adopterName}`,
      `Issuing Shelter: ${cert.shelterName || orgProfile.organizationName}`,
      `Adoption Date: ${cert.issuedDate}`,
      `Status: ${cert.status || "ISSUED"}`,
    ].join("\n");

    const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${(cert.certificateNumber || cert.id)
      .toString()
      .toLowerCase()}-adoption-certificate.txt`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleSaveOrgProfile = (e) => {
    e.preventDefault();
    setBanner({
      type: "success",
      text: "Saved organization profile details.",
    });
  };

  const kpiCards = [
    {
      label: "Total Registered Pets",
      value: pets.length,
      sub: "In shelter database",
      icon: PawPrint,
      color: "bg-blue-50 text-[#2563EB]",
    },
    {
      label: "Available for Adoption",
      value: availablePetsCount,
      sub: "Open for applications",
      icon: CheckCircle2,
      color: "bg-emerald-50 text-[#10B981]",
    },
    {
      label: "Pending Applications",
      value: pendingAppsCount,
      sub: "Needs shelter decision",
      icon: FileCheck2,
      color: "bg-amber-50 text-[#F59E0B]",
    },
    {
      label: "Completed Adoptions",
      value: completedAdoptionsCount,
      sub: "Approved placements",
      icon: Award,
      color: "bg-indigo-50 text-[#172554]",
    },
    {
      label: "Active Rescue Cases",
      value: activeRescuesCount,
      sub: "Ongoing rescue missions",
      icon: LifeBuoy,
      color: "bg-rose-50 text-[#EF4444]",
    },
  ];

  const previewModalPhoto = sanitizeImageUrl(
    petForm.photoUrl,
    petForm.breed,
    petForm.species
  );

  return (
    <DashboardLayout
      roleTitle="Shelter / NGO Portal"
      navItems={NAV_ITEMS}
      activeTab={activeTab}
      onSelectTab={(tab) => {
        setActiveTab(tab);
        if (tab === "notifications") {
          markRoleNotificationsRead("SHELTER");
          setCrossNotifications(getNotificationsForRole("SHELTER"));
        }
      }}
      user={{
        ...user,
        fullName: user?.fullName || user?.name || "Ram Kumar",
        role: "SHELTER",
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
        <LoadingSpinner label="Loading shelter workspace..." />
      ) : (
        <>
          {/* OVERVIEW */}
          {activeTab === "overview" && (
            <div className="space-y-6">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h1 className="text-2xl font-bold text-[#172554]">
                    Shelter Operations Dashboard
                  </h1>
                  <p className="text-sm text-[#64748B]">
                    Manage pets, verify adopter PawDocs, approve adoptions, dispatch rescues, and issue PawCert certificates.
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={openCreatePet}
                    className="pc-btn-primary inline-flex items-center gap-1.5 px-4 py-2 text-sm"
                  >
                    <Plus className="h-4 w-4" />
                    <span>Register Pet</span>
                  </button>
                  <button
                    type="button"
                    onClick={openCreateRescue}
                    className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
                  >
                    Register Rescue
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
                {kpiCards.map((card) => {
                  const Icon = card.icon;
                  return (
                    <div key={card.label} className="pc-card p-5">
                      <div className="flex items-center justify-between gap-2">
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

              <div className="pc-card p-6 space-y-4">
                <h2 className="text-base font-bold text-[#172554]">
                  PawInsights — Shelter Operations Chart
                </h2>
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

          {/* PET MANAGEMENT */}
          {activeTab === "pets" && (
            <div className="space-y-6">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h1 className="text-2xl font-bold text-[#172554]">
                    Pet Management
                  </h1>
                  <p className="text-sm text-[#64748B]">
                    Register new pets, paste image URLs, edit details, update vaccination/health notes, and change availability.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={openCreatePet}
                  className="pc-btn-primary inline-flex items-center gap-1.5 px-4 py-2 text-sm self-start sm:self-auto"
                >
                  <Plus className="h-4 w-4" />
                  <span>Register Pet</span>
                </button>
              </div>

              <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
                {pets.map((pet, idx) => {
                  const key = pet.id || idx;
                  const isFull = fullViewMap[key] !== false;
                  const photo = sanitizeImageUrl(
                    pet.photoUrl || pet.imageUrl,
                    pet.breed,
                    pet.species
                  );

                  return (
                    <div
                      key={key}
                      className="pc-card overflow-hidden flex flex-col justify-between"
                    >
                      <div>
                        <div
                          className={`relative h-52 w-full bg-slate-100 overflow-hidden ${
                            isFull ? "flex items-center justify-center p-2" : ""
                          }`}
                        >
                          <img
                            src={photo}
                            alt={pet.name}
                            onError={(e) => {
                              e.currentTarget.onerror = null;
                              e.currentTarget.src = getFallbackPetImage(pet);
                            }}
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
                                [key]: !isFull,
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
                        <div className="p-4 space-y-2">
                          <div className="flex items-center justify-between gap-2">
                            <h3 className="text-base font-bold text-[#172554]">
                              {pet.name}
                            </h3>
                            <StatusBadge
                              status={
                                pet.status || pet.adoptionStatus || "AVAILABLE"
                              }
                            />
                          </div>
                          <p className="text-xs text-[#64748B]">
                            {pet.species || "DOG"} • {pet.breed || "Mixed"} •{" "}
                            {pet.age ?? 2} yrs
                          </p>
                          <p className="flex items-center gap-1 text-xs text-[#64748B]">
                            <MapPin className="h-3.5 w-3.5 text-[#2563EB]" />
                            {pet.location || "Chennai"}
                          </p>
                        </div>
                      </div>
                      <div className="border-t border-slate-100 bg-slate-50/70 px-4 py-3 flex justify-end">
                        <button
                          type="button"
                          onClick={() => openEditPet(pet)}
                          className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-[#172554] hover:bg-slate-50"
                        >
                          Edit Pet
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* ADOPTION APPLICATIONS (SHELTER APPROVAL & CERTIFICATE DISPATCH) */}
          {activeTab === "applications" && (
            <div className="space-y-6">
              <div>
                <h1 className="text-2xl font-bold text-[#172554]">
                  Incoming Adoption Applications
                </h1>
                <p className="text-sm text-[#64748B]">
                  Review adopter applications submitted for your shelter&apos;s pets, approve or reject them, and send PawCert certificates.
                </p>
              </div>

              <DataTable
                searchPlaceholder="Search applications by pet or adopter..."
                filterConfig={{
                  label: "Status",
                  options: ["ALL", "PENDING", "APPROVED", "REJECTED"],
                  getValue: (r) => r.status,
                }}
                data={applications}
                columns={[
                  { key: "id", header: "App ID" },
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
                    key: "applicantName",
                    header: "Adopter",
                    render: (r) => r.applicantName || r.adopterName || "Adopter",
                  },
                  {
                    key: "housingType",
                    header: "Home Setup",
                    render: (r) => r.housingType || "Apartment / Home",
                  },
                  {
                    key: "status",
                    header: "Status",
                    render: (r) => <StatusBadge status={r.status || "PENDING"} />,
                  },
                  {
                    key: "decision",
                    header: "Shelter Action",
                    render: (r) => (
                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            handleApplicationDecision(r, "APPROVED", false)
                          }
                          className="rounded-md bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700 hover:bg-emerald-100"
                        >
                          Approve
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            handleApplicationDecision(r, "APPROVED", true)
                          }
                          className="inline-flex items-center gap-1 rounded-md bg-[#2563EB] px-2.5 py-1 text-xs font-semibold text-white hover:bg-blue-700"
                        >
                          <Send className="h-3 w-3" />
                          <span>Approve &amp; Send Cert</span>
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            handleApplicationDecision(r, "REJECTED", false)
                          }
                          className="rounded-md bg-rose-50 px-2.5 py-1 text-xs font-semibold text-rose-700 hover:bg-rose-100"
                        >
                          Reject
                        </button>
                      </div>
                    ),
                  },
                ]}
              />
            </div>
          )}

          {/* ADOPTION DOCUMENTS (SHELTER VERIFICATION & APPROVAL) */}
          {activeTab === "documents" && (
            <div className="space-y-6">
              <div className="rounded-2xl border border-slate-200 bg-white p-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="space-y-1">
                  <div className="inline-flex items-center gap-1.5 rounded-full bg-[#EFF6FF] px-3 py-1 text-xs font-semibold text-[#2563EB]">
                    <ShieldCheck className="h-3.5 w-3.5" />
                    <span>Shelter Verification Desk</span>
                  </div>
                  <h1 className="text-2xl font-bold text-[#172554]">
                    PawDocs — Adopter Document Verification
                  </h1>
                  <p className="text-sm text-[#64748B]">
                    Verify ID proofs and home checks uploaded by adopters, approve applications, and send official PawCert certificates.
                  </p>
                </div>
              </div>

              <div className="pc-card p-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <input
                  type="text"
                  value={docSearch}
                  onChange={(e) => setDocSearch(e.target.value)}
                  placeholder="Search by application ID, pet name, or adopter..."
                  className="pc-input max-w-md"
                />
                <select
                  value={docStatusFilter}
                  onChange={(e) => setDocStatusFilter(e.target.value)}
                  className="pc-input w-44"
                >
                  <option value="ALL">All Statuses</option>
                  <option value="PENDING">Pending</option>
                  <option value="APPROVED">Approved</option>
                  <option value="REJECTED">Rejected</option>
                </select>
              </div>

              <div className="space-y-4">
                {filteredApplicationsForDocs.map((app) => (
                  <div key={app.id} className="pc-card p-6 space-y-4">
                    <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                      <div className="flex items-center gap-4">
                        <img
                          src={app.photoUrl || SHELTER_IMAGES.GOLDEN_RETRIEVER}
                          alt={app.petName}
                          className="h-16 w-16 rounded-xl object-cover border border-slate-200 shrink-0"
                        />
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-xs font-bold text-[#2563EB]">
                              {app.id}
                            </span>
                            <h2 className="text-lg font-bold text-[#172554]">
                              {app.petName}
                            </h2>
                            <span className="rounded-md bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-700">
                              Adopter: {app.applicantName || app.adopterName || "Anurag"}
                            </span>
                            <StatusBadge status={app.status || "PENDING"} />
                          </div>
                          <p className="mt-1 text-xs text-[#64748B]">
                            Submitted {app.submittedDate || "2026-12-08"} •{" "}
                            {app.housingType || "Apartment"}
                          </p>
                          {app.notes && (
                            <p className="mt-1 text-xs text-slate-700">
                              {app.notes}
                            </p>
                          )}
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-2 self-start lg:self-auto">
                        <button
                          type="button"
                          onClick={() =>
                            handleApplicationDecision(app, "APPROVED", false)
                          }
                          className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-emerald-700"
                        >
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          <span>Approve Application</span>
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            handleApplicationDecision(app, "APPROVED", true)
                          }
                          className="pc-btn-primary inline-flex items-center gap-1.5 px-3.5 py-2 text-xs"
                        >
                          <Award className="h-3.5 w-3.5" />
                          <span>Approve &amp; Send Certificate</span>
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            handleApplicationDecision(app, "REJECTED", false)
                          }
                          className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-100"
                        >
                          Reject
                        </button>
                      </div>
                    </div>

                    <div className="border-t border-slate-100 pt-4 space-y-2.5">
                      <p className="text-xs font-bold uppercase tracking-wider text-[#64748B]">
                        Submitted Adopter Verification Documents
                      </p>
                      <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                        {(app.documents || []).map((doc, dIdx) => {
                          const docKey = doc.id || `${app.id}-doc-${dIdx}`;
                          return (
                            <div
                              key={docKey}
                              className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between rounded-xl border border-slate-200 bg-[#F4F7FC]/70 p-3.5"
                            >
                              <div className="flex items-center gap-3 min-w-0">
                                <FileText className="h-4 w-4 text-[#2563EB] shrink-0" />
                                <div className="min-w-0">
                                  <p className="truncate text-xs font-bold text-[#172554]">
                                    {doc.name}
                                  </p>
                                  <p className="text-[11px] text-[#64748B]">
                                    {doc.type} • Uploaded {doc.uploadedAt || "2026-12-10"}
                                  </p>
                                </div>
                              </div>

                              <div className="flex items-center gap-2 shrink-0">
                                <StatusBadge
                                  status={
                                    doc.status ||
                                    (doc.verified ? "VERIFIED" : "PENDING")
                                  }
                                />
                                <button
                                  type="button"
                                  onClick={() =>
                                    handleVerifyDocument(
                                      app.id,
                                      docKey,
                                      "VERIFIED"
                                    )
                                  }
                                  className="inline-flex items-center gap-1 rounded-md bg-emerald-600 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-emerald-700"
                                >
                                  <Check className="h-3 w-3" />
                                  <span>Verify</span>
                                </button>
                                <button
                                  type="button"
                                  onClick={() =>
                                    handleVerifyDocument(
                                      app.id,
                                      docKey,
                                      "REJECTED"
                                    )
                                  }
                                  className="inline-flex items-center gap-1 rounded-md bg-rose-50 px-2.5 py-1 text-[11px] font-semibold text-rose-700 hover:bg-rose-100"
                                >
                                  <XCircle className="h-3 w-3" />
                                  <span>Reject</span>
                                </button>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* RESCUE MANAGEMENT */}
          {activeTab === "rescues" && (
            <div className="space-y-6">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h1 className="text-2xl font-bold text-[#172554]">
                    Rescue Management
                  </h1>
                  <p className="text-sm text-[#64748B]">
                    Register rescue cases, log animal condition and location, and update case status.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={openCreateRescue}
                  className="pc-btn-primary inline-flex items-center gap-1.5 px-4 py-2 text-sm self-start sm:self-auto"
                >
                  <Plus className="h-4 w-4" />
                  <span>Register Rescue</span>
                </button>
              </div>

              <div className="grid grid-cols-1 gap-4">
                {rescues.map((r) => (
                  <div
                    key={r.id}
                    className="pc-card p-5 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="flex items-center gap-4">
                      <img
                        src={r.photoUrl || SHELTER_IMAGES.RESCUE_PUP}
                        alt={r.summary}
                        className="h-16 w-20 rounded-xl object-cover border border-slate-200 shrink-0"
                      />
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-bold text-[#2563EB]">
                            Case #{r.id}
                          </span>
                          <h3 className="text-base font-bold text-[#172554]">
                            {r.summary}
                          </h3>
                          <StatusBadge status={r.status || "REPORTED"} />
                        </div>
                        <p className="text-xs text-[#64748B]">
                          Location:{" "}
                          <strong className="text-slate-700">
                            {r.location || "Chennai"}
                          </strong>{" "}
                          • Assigned:{" "}
                          <strong className="text-slate-700">
                            {r.assignedTo || "Unassigned"}
                          </strong>
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => openEditRescue(r)}
                      className="rounded-lg border border-slate-300 bg-white px-3.5 py-1.5 text-xs font-semibold text-[#172554] hover:bg-slate-50 self-start sm:self-auto"
                    >
                      Edit Case
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* VOLUNTEER COORDINATION */}
          {activeTab === "volunteers" && (
            <div className="space-y-6">
              <div>
                <h1 className="text-2xl font-bold text-[#172554]">
                  Volunteer Coordination
                </h1>
                <p className="text-sm text-[#64748B]">
                  View volunteer availability, assign rescue tasks, and monitor rescue completion.
                </p>
              </div>

              <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
                <form
                  onSubmit={handleAddVolunteer}
                  className="pc-card p-5 space-y-3.5"
                >
                  <h2 className="text-base font-semibold text-[#172554]">
                    Add Volunteer to Roster
                  </h2>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={volForm.name}
                      onChange={(e) =>
                        setVolForm({ ...volForm, name: e.target.value })
                      }
                      className="pc-input"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Email *
                    </label>
                    <input
                      type="email"
                      required
                      value={volForm.email}
                      onChange={(e) =>
                        setVolForm({ ...volForm, email: e.target.value })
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
                      value={volForm.availability}
                      onChange={(e) =>
                        setVolForm({ ...volForm, availability: e.target.value })
                      }
                      className="pc-input"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Preferred Area
                    </label>
                    <input
                      type="text"
                      value={volForm.area}
                      onChange={(e) =>
                        setVolForm({ ...volForm, area: e.target.value })
                      }
                      placeholder="e.g., South Chennai"
                      className="pc-input"
                    />
                  </div>
                  <button
                    type="submit"
                    className="pc-btn-primary w-full py-2 text-sm"
                  >
                    Save Volunteer
                  </button>
                </form>

                <div className="lg:col-span-2 space-y-4">
                  <div className="pc-card p-5 space-y-3">
                    <h2 className="text-base font-semibold text-[#172554]">
                      Volunteer Availability Roster
                    </h2>
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      {volunteers.map((v) => (
                        <div
                          key={v.id}
                          className="rounded-xl border border-slate-200 bg-[#F4F7FC]/70 p-3.5 text-xs space-y-1"
                        >
                          <p className="font-bold text-sm text-[#172554]">
                            {v.name}
                          </p>
                          <p className="text-[#64748B]">{v.email}</p>
                          <p className="font-semibold text-[#2563EB]">
                            {v.availability}
                          </p>
                          {v.area && (
                            <p className="text-[#64748B]">Area: {v.area}</p>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="pc-card p-5 space-y-3">
                    <h2 className="text-base font-semibold text-[#172554]">
                      Assign Rescue Cases
                    </h2>
                    {rescues.map((r) => (
                      <div
                        key={r.id}
                        className="flex flex-col gap-2 rounded-xl border border-slate-200 p-3.5 sm:flex-row sm:items-center sm:justify-between text-xs"
                      >
                        <div>
                          <p className="font-bold text-[#172554]">
                            Case #{r.id}: {r.summary}
                          </p>
                          <p className="text-[#64748B]">
                            Assigned to: {r.assignedTo || "Unassigned"} •{" "}
                            {r.status}
                          </p>
                        </div>
                        <div className="flex items-center gap-2">
                          <input
                            type="text"
                            value={assignInputs[r.id] || ""}
                            onChange={(e) =>
                              setAssignInputs((prev) => ({
                                ...prev,
                                [r.id]: e.target.value,
                              }))
                            }
                            placeholder="Volunteer email"
                            className="pc-input py-1.5 text-xs w-44"
                          />
                          <button
                            type="button"
                            onClick={() => handleAssignRescue(r.id)}
                            className="pc-btn-primary px-3 py-1.5 text-xs"
                          >
                            Assign
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ADOPTION CERTIFICATES */}
          {activeTab === "certificates" && (
            <div className="space-y-6">
              <div>
                <h1 className="text-2xl font-bold text-[#172554]">
                  PawCert — Digital Adoption Certificates
                </h1>
                <p className="text-sm text-[#64748B]">
                  Issue and send adoption certificates to approved adopters and download official copies.
                </p>
              </div>

              <form
                onSubmit={handleIssueCertificate}
                className="pc-card p-5 grid grid-cols-1 gap-4 md:grid-cols-12 items-end"
              >
                <div className="md:col-span-3">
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
                <div className="md:col-span-3">
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Adopter Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={certForm.adopterName}
                    onChange={(e) =>
                      setCertForm({ ...certForm, adopterName: e.target.value })
                    }
                    className="pc-input"
                  />
                </div>
                <div className="md:col-span-3">
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Adoption Date
                  </label>
                  <input
                    type="date"
                    value={certForm.issuedDate}
                    onChange={(e) =>
                      setCertForm({ ...certForm, issuedDate: e.target.value })
                    }
                    className="pc-input"
                  />
                </div>
                <div className="md:col-span-3">
                  <button
                    type="submit"
                    disabled={issuingCert}
                    className="pc-btn-primary w-full py-2.5 text-sm"
                  >
                    {issuingCert ? "Sending..." : "Issue & Send Certificate"}
                  </button>
                </div>
              </form>

              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap gap-2">
                  {certificates.map((cert) => (
                    <button
                      key={cert.id}
                      type="button"
                      onClick={() => setSelectedCertId(cert.id)}
                      className={`rounded-lg px-3 py-1.5 text-xs font-semibold border ${
                        activeCertificate?.id === cert.id
                          ? "border-[#2563EB] bg-[#EFF6FF] text-[#172554]"
                          : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                      }`}
                    >
                      {cert.certificateNumber || cert.id} • {cert.petName} →{" "}
                      {cert.adopterName}
                    </button>
                  ))}
                </div>

                {activeCertificate && (
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        handleDownloadCertificateSummary(activeCertificate)
                      }
                      className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-[#172554] hover:bg-slate-50"
                    >
                      <Download className="h-3.5 w-3.5 text-[#2563EB]" />
                      <span>Download Summary</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => window.print()}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-[#172554] px-3.5 py-2 text-xs font-semibold text-white hover:bg-slate-800"
                    >
                      <Printer className="h-3.5 w-3.5" />
                      <span>Print Certificate</span>
                    </button>
                  </div>
                )}
              </div>

              {activeCertificate && (
                <div className="pc-card p-6">
                  <PawCertificateCard certificate={activeCertificate} />
                </div>
              )}
            </div>
          )}

          {/* SHELTER REPORTS */}
          {activeTab === "reports" && (
            <div className="space-y-6">
              <div>
                <h1 className="text-2xl font-bold text-[#172554]">
                  Shelter Reports &amp; Analytics (PawInsights)
                </h1>
                <p className="text-sm text-[#64748B]">
                  Pet registration, adoption, rescue, volunteer activity, and shelter supply reports.
                </p>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <div className="pc-card p-5">
                  <p className="text-xs font-semibold text-[#64748B]">
                    Pets Registered
                  </p>
                  <p className="mt-2 text-2xl font-bold text-[#172554]">
                    {pets.length}
                  </p>
                </div>
                <div className="pc-card p-5">
                  <p className="text-xs font-semibold text-[#64748B]">
                    Adoptions Approved
                  </p>
                  <p className="mt-2 text-2xl font-bold text-emerald-600">
                    {completedAdoptionsCount}
                  </p>
                </div>
                <div className="pc-card p-5">
                  <p className="text-xs font-semibold text-[#64748B]">
                    Rescues Completed
                  </p>
                  <p className="mt-2 text-2xl font-bold text-[#2563EB]">
                    {completedRescuesCount}
                  </p>
                </div>
                <div className="pc-card p-5">
                  <p className="text-xs font-semibold text-[#64748B]">
                    Active Volunteers
                  </p>
                  <p className="mt-2 text-2xl font-bold text-[#172554]">
                    {volunteers.length}
                  </p>
                </div>
              </div>

              <div className="pc-card p-6">
                <div className="h-72 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={chartData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                      <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                      <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
                      <Tooltip />
                      <Bar dataKey="count" fill="#172554" radius={[6, 6, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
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
                    <span>Shelter Activity Feed</span>
                  </div>
                  <h1 className="text-2xl font-bold text-[#172554]">
                    Notifications ({unreadNotificationsCount} unread)
                  </h1>
                  <p className="text-sm text-[#64748B]">
                    Real-time alerts across adoption applications, rescue dispatch cases, and PawCert issuances.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setReadIds(notifications.map((item) => item.id));
                    markRoleNotificationsRead("SHELTER");
                    setCrossNotifications(getNotificationsForRole("SHELTER"));
                  }}
                  className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-[#172554] hover:bg-slate-50 self-start sm:self-auto"
                >
                  Mark All as Read
                </button>
              </div>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {notifications.map((n) => {
                  const isRead = readIds.includes(n.id) || n.read === true;
                  return (
                    <div
                      key={n.id}
                      className={`pc-card p-5 flex flex-col justify-between gap-4 border ${
                        isRead ? "border-slate-200 opacity-80" : "border-blue-200"
                      }`}
                    >
                      <div className="space-y-1.5">
                        <div className="flex items-center justify-between gap-2">
                          <span className="rounded-full bg-[#EFF6FF] px-2.5 py-0.5 text-[11px] font-semibold text-[#2563EB]">
                            {n.category}
                          </span>
                          <span className="text-[11px] font-semibold text-slate-400">
                            {isRead ? "Read" : "New"}
                          </span>
                        </div>
                        <h3 className="text-sm font-bold text-[#172554]">
                          {n.title}
                        </h3>
                        <p className="text-xs text-[#64748B]">{n.detail}</p>
                      </div>

                      <div className="flex items-center justify-between pt-3 border-t border-slate-100 text-xs">
                        <button
                          type="button"
                          onClick={() => setActiveTab(n.tab)}
                          className="font-semibold text-[#2563EB] hover:underline"
                        >
                          Open Section →
                        </button>
                        {!isRead && (
                          <button
                            type="button"
                            onClick={() => {
                              setReadIds((prev) => [...prev, n.id]);
                              markRoleNotificationsRead("SHELTER", n.id);
                              setCrossNotifications(getNotificationsForRole("SHELTER"));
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

          {/* ORGANIZATION PROFILE */}
          {activeTab === "profile" && (
            <div className="space-y-6">
              <div className="pc-card overflow-hidden">
                <div className="relative h-48 w-full bg-slate-900">
                  <img
                    src={SHELTER_IMAGES.SHELTER_BANNER}
                    alt="Shelter rescue team"
                    className="h-full w-full object-cover opacity-65"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-900/35 to-transparent p-6 flex flex-col justify-end text-white">
                    <div className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold w-fit mb-2">
                      <ShieldCheck className="h-3.5 w-3.5" />
                      <span>Verified Partner Shelter • {orgProfile.regNumber}</span>
                    </div>
                    <h1 className="text-2xl font-bold">
                      {orgProfile.organizationName}
                    </h1>
                    <p className="text-xs text-slate-200 max-w-2xl mt-1">
                      {orgProfile.about}
                    </p>
                  </div>
                </div>

                <div className="p-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 text-xs border-b border-slate-100">
                  <div className="flex items-center gap-2.5 text-slate-700">
                    <Phone className="h-4 w-4 text-[#2563EB] shrink-0" />
                    <span>{orgProfile.phone}</span>
                  </div>
                  <div className="flex items-center gap-2.5 text-slate-700">
                    <Mail className="h-4 w-4 text-[#2563EB] shrink-0" />
                    <span>{orgProfile.email}</span>
                  </div>
                  <div className="flex items-center gap-2.5 text-slate-700">
                    <Clock className="h-4 w-4 text-[#2563EB] shrink-0" />
                    <span>{orgProfile.operatingHours}</span>
                  </div>
                  <div className="flex items-center gap-2.5 text-slate-700">
                    <Globe className="h-4 w-4 text-[#2563EB] shrink-0" />
                    <span>{orgProfile.address}</span>
                  </div>
                </div>

                <form
                  onSubmit={handleSaveOrgProfile}
                  className="p-6 grid grid-cols-1 gap-4 md:grid-cols-2"
                >
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Organization Name
                    </label>
                    <input
                      type="text"
                      value={orgProfile.organizationName}
                      onChange={(e) =>
                        setOrgProfile({
                          ...orgProfile,
                          organizationName: e.target.value,
                        })
                      }
                      className="pc-input"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Registration ID
                    </label>
                    <input
                      type="text"
                      value={orgProfile.regNumber}
                      onChange={(e) =>
                        setOrgProfile({
                          ...orgProfile,
                          regNumber: e.target.value,
                        })
                      }
                      className="pc-input"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Contact Phone
                    </label>
                    <input
                      type="text"
                      value={orgProfile.phone}
                      onChange={(e) =>
                        setOrgProfile({ ...orgProfile, phone: e.target.value })
                      }
                      className="pc-input"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Operating Hours
                    </label>
                    <input
                      type="text"
                      value={orgProfile.operatingHours}
                      onChange={(e) =>
                        setOrgProfile({
                          ...orgProfile,
                          operatingHours: e.target.value,
                        })
                      }
                      className="pc-input"
                    />
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Shelter Address
                    </label>
                    <input
                      type="text"
                      value={orgProfile.address}
                      onChange={(e) =>
                        setOrgProfile({
                          ...orgProfile,
                          address: e.target.value,
                        })
                      }
                      className="pc-input"
                    />
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Mission &amp; Rescue Summary
                    </label>
                    <textarea
                      rows={3}
                      value={orgProfile.about}
                      onChange={(e) =>
                        setOrgProfile({ ...orgProfile, about: e.target.value })
                      }
                      className="pc-input"
                    />
                  </div>
                  <div className="md:col-span-2 flex justify-end">
                    <button
                      type="submit"
                      className="pc-btn-primary px-5 py-2 text-sm"
                    >
                      Save Organization Profile
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}
        </>
      )}

      {/* Register / Edit Pet Modal with Live Image Preview */}
      <Modal
        isOpen={petModalOpen}
        onClose={() => setPetModalOpen(false)}
        title={editingPet ? `Edit ${editingPet.name}` : "Register New Pet"}
      >
        <form onSubmit={handleSavePet} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Name *
              </label>
              <input
                type="text"
                required
                value={petForm.name}
                onChange={(e) =>
                  setPetForm({ ...petForm, name: e.target.value })
                }
                className="pc-input"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Species
              </label>
              <select
                value={petForm.species}
                onChange={(e) =>
                  setPetForm({ ...petForm, species: e.target.value })
                }
                className="pc-input"
              >
                <option value="DOG">Dog</option>
                <option value="CAT">Cat</option>
                <option value="RABBIT">Rabbit</option>
                <option value="BIRD">Bird</option>
                <option value="OTHER">Other</option>
              </select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Breed
              </label>
              <input
                type="text"
                value={petForm.breed}
                onChange={(e) =>
                  setPetForm({ ...petForm, breed: e.target.value })
                }
                className="pc-input"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Age (yrs)
              </label>
              <input
                type="number"
                value={petForm.age}
                onChange={(e) =>
                  setPetForm({ ...petForm, age: e.target.value })
                }
                className="pc-input"
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Location
              </label>
              <input
                type="text"
                value={petForm.location}
                onChange={(e) =>
                  setPetForm({ ...petForm, location: e.target.value })
                }
                className="pc-input"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Status
              </label>
              <select
                value={petForm.status}
                onChange={(e) =>
                  setPetForm({ ...petForm, status: e.target.value })
                }
                className="pc-input"
              >
                <option value="AVAILABLE">AVAILABLE</option>
                <option value="ADOPTED">ADOPTED</option>
                <option value="IN_CARE">IN_CARE</option>
              </select>
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Photo URL (paste direct image link)
            </label>
            <input
              type="text"
              value={petForm.photoUrl}
              onChange={(e) =>
                setPetForm({ ...petForm, photoUrl: e.target.value })
              }
              placeholder="https://images.unsplash.com/..."
              className="pc-input"
            />
            <div className="mt-2 flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 p-2.5">
              <img
                src={previewModalPhoto}
                alt="Pet preview"
                onError={(e) => {
                  e.currentTarget.onerror = null;
                  e.currentTarget.src = getFallbackPetImage(petForm);
                }}
                className="h-14 w-14 rounded-lg object-cover border border-slate-200 shrink-0"
              />
              <p className="text-[11px] text-[#64748B]">
                Live photo preview — right-click an image and select{" "}
                <strong>Copy image address</strong> for best results.
              </p>
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setPetModalOpen(false)}
              className="rounded-lg border border-slate-300 px-4 py-2 text-xs font-medium"
            >
              Cancel
            </button>
            <button type="submit" className="pc-btn-primary px-4 py-2 text-xs">
              Save Pet
            </button>
          </div>
        </form>
      </Modal>

      {/* Register / Edit Rescue Modal */}
      <Modal
        isOpen={rescueModalOpen}
        onClose={() => setRescueModalOpen(false)}
        title={editingRescue ? `Edit Rescue #${editingRescue.id}` : "Register Rescue Case"}
      >
        <form onSubmit={handleSaveRescue} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Summary &amp; Condition *
            </label>
            <input
              type="text"
              required
              value={rescueForm.summary}
              onChange={(e) =>
                setRescueForm({ ...rescueForm, summary: e.target.value })
              }
              className="pc-input"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Location
              </label>
              <input
                type="text"
                value={rescueForm.location}
                onChange={(e) =>
                  setRescueForm({ ...rescueForm, location: e.target.value })
                }
                className="pc-input"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Status
              </label>
              <select
                value={rescueForm.status}
                onChange={(e) =>
                  setRescueForm({ ...rescueForm, status: e.target.value })
                }
                className="pc-input"
              >
                <option value="REPORTED">REPORTED</option>
                <option value="IN_PROGRESS">IN_PROGRESS</option>
                <option value="RESOLVED">RESOLVED</option>
              </select>
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setRescueModalOpen(false)}
              className="rounded-lg border border-slate-300 px-4 py-2 text-xs font-medium"
            >
              Cancel
            </button>
            <button type="submit" className="pc-btn-primary px-4 py-2 text-xs">
              Save Rescue
            </button>
          </div>
        </form>
      </Modal>
    </DashboardLayout>
  );
}