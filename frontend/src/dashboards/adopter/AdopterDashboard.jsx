import React, { useEffect, useMemo, useState } from "react";
import {
  LayoutDashboard,
  Search,
  FileText,
  HeartHandshake,
  Activity,
  Stethoscope,
  ClipboardList,
  Utensils,
  Award,
  Bell,
  UserCircle,
  Heart,
  MapPin,
  Download,
  Edit3,
  CheckCircle2,
  AlertCircle,
  Maximize2,
  Crop,
  Sparkles,
  Plus,
  Clock,
  ShieldCheck,
  Syringe,
  Pill,
  Calendar,
  Eye,
  Upload,
  Printer,
} from "lucide-react";
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";
import DashboardLayout from "../../layouts/DashboardLayout";
import StatusBadge from "../../components/ui/StatusBadge";
import LoadingSpinner from "../../components/ui/LoadingSpinner";
import EmptyState from "../../components/ui/EmptyState";
import DataTable from "../../components/ui/DataTable";
import Modal from "../../components/ui/Modal";
import PawCertificateCard from "../../components/PawCertificateCard";
import { petsAPI, adoptionsAPI, certificatesAPI } from "../../services/api";
import {
  SYNC_KEYS,
  readSyncList,
  writeSyncList,
  pushCrossNotification,
  getNotificationsForRole,
  markRoleNotificationsRead,
} from "../../utils/pawconnectSync";

const SHARED_PETS_KEY = SYNC_KEYS.PETS || "pawconnect_pets";

const NAV_ITEMS = [
  { id: "overview", label: "Dashboard", icon: LayoutDashboard },
  { id: "browse-pets", label: "Browse Pets", icon: Search },
  { id: "applications", label: "My Adoption Applications", icon: FileText },
  { id: "my-pets", label: "My Pets", icon: HeartHandshake },
  { id: "wellness", label: "Pet Wellness Tracker", icon: Activity },
  { id: "vet-appointments", label: "Veterinary Appointments", icon: Stethoscope },
  { id: "health-records", label: "Health Records", icon: ClipboardList },
  { id: "nutrition", label: "Nutrition & Care Planner", icon: Utensils },
  { id: "certificates", label: "Certificates", icon: Award },
  { id: "notifications", label: "Notifications", icon: Bell },
  { id: "profile", label: "Profile", icon: UserCircle },
];

const VET_DIRECTORY = [
  {
    id: "vet-1",
    name: "Dr. Meera Krishnan",
    specialization: "General & Preventive Care",
    clinic: "Marina Pet Care Clinic",
    slots: ["09:30 AM", "11:00 AM", "04:00 PM"],
  },
  {
    id: "vet-2",
    name: "Dr. Rohan Verma",
    specialization: "Internal Medicine & Diagnostics",
    clinic: "Velachery Animal Hospital",
    slots: ["10:30 AM", "02:30 PM", "05:15 PM"],
  },
  {
    id: "vet-3",
    name: "Dr. Ananya Rao",
    specialization: "Vaccination & Wellness",
    clinic: "Guindy Companion Vet Centre",
    slots: ["09:00 AM", "01:30 PM", "03:45 PM"],
  },
];

const BREED_PHOTOS = {
  "GOLDEN RETRIEVER":
    "https://images.unsplash.com/photo-1633722715463-d30f4f325e24?auto=format&fit=crop&w=900&q=80",
  INDIE:
    "https://images.unsplash.com/photo-1587300003388-59208cc962cb?auto=format&fit=crop&w=900&q=80",
  BEAGLE:
    "https://images.unsplash.com/photo-1505628346881-b72b27e84530?auto=format&fit=crop&w=900&q=80",
  "GERMAN SHEPHERD":
    "https://images.unsplash.com/photo-1589941013453-ec89f33b5e95?auto=format&fit=crop&w=900&q=80",
  "SIBERIAN HUSKY":
    "https://images.unsplash.com/photo-1605568427561-40dd23c2acea?auto=format&fit=crop&w=900&q=80",
  PUG:
    "https://images.unsplash.com/photo-1517849845537-4d257902454a?auto=format&fit=crop&w=900&q=80",
  PERSIAN:
    "https://images.unsplash.com/photo-1518791841217-8f162f1e1131?auto=format&fit=crop&w=900&q=80",
  SIAMESE:
    "https://images.unsplash.com/photo-1513245543132-31f507417b26?auto=format&fit=crop&w=900&q=80",
  "MAINE COON":
    "https://images.unsplash.com/photo-1533738363-b7f9aef128ce?auto=format&fit=crop&w=900&q=80",
  "HOLLAND LOP":
    "https://images.unsplash.com/photo-1585110396000-c9ffd4e4b308?auto=format&fit=crop&w=900&q=80",
  "MINI REX":
    "https://images.unsplash.com/photo-1535241749838-299277b6305f?auto=format&fit=crop&w=900&q=80",
  BUDGIE:
    "https://images.unsplash.com/photo-1552728089-57bdde30beb3?auto=format&fit=crop&w=900&q=80",
  COCKATIEL:
    "https://images.unsplash.com/photo-1522926193341-e9ffd686c60f?auto=format&fit=crop&w=900&q=80",
  "FANCY MOUSE":
    "https://images.unsplash.com/photo-1425082661705-1834bfd09dca?auto=format&fit=crop&w=900&q=80",
  "DWARF MOUSE":
    "https://images.unsplash.com/photo-1548767797-d8c844163c4c?auto=format&fit=crop&w=900&q=80",
};

const SPECIES_GALLERIES = {
  DOG: [
    BREED_PHOTOS["GOLDEN RETRIEVER"],
    BREED_PHOTOS.INDIE,
    BREED_PHOTOS.BEAGLE,
    BREED_PHOTOS["GERMAN SHEPHERD"],
    BREED_PHOTOS["SIBERIAN HUSKY"],
  ],
  CAT: [
    BREED_PHOTOS.PERSIAN,
    BREED_PHOTOS.SIAMESE,
    BREED_PHOTOS["MAINE COON"],
  ],
  RABBIT: [BREED_PHOTOS["HOLLAND LOP"], BREED_PHOTOS["MINI REX"]],
  BIRD: [BREED_PHOTOS.BUDGIE, BREED_PHOTOS.COCKATIEL],
  MOUSE: [BREED_PHOTOS["FANCY MOUSE"], BREED_PHOTOS["DWARF MOUSE"]],
  DEFAULT:
    "https://images.unsplash.com/photo-1548199973-03cce0bbc87b?auto=format&fit=crop&w=900&q=80",
};

const NAME_DEFAULTS = {
  BUDDY: {
    age: 2,
    location: "Nanganallur, Chennai",
    shelterName: "City Paw Shelter",
    vaccinationNotes: "Rabies, DHPPiL & Dewormed (Up to date)",
    healthNotes: "Friendly, energetic, and vet-certified healthy.",
  },
  AIDEN: {
    age: 2,
    location: "Pallavaram, Chennai",
    shelterName: "City Paw Shelter",
    vaccinationNotes: "Anti-Rabies & Core Canine Vaccines Complete",
    healthNotes: "Loyal, alert, and ready for an active family.",
  },
};

const EXTRA_COMPANIONS = [
  {
    id: "seed-beagle",
    name: "Barnaby",
    species: "DOG",
    breed: "Beagle",
    age: 2,
    gender: "MALE",
    status: "AVAILABLE",
    location: "Velachery, Chennai",
    shelterName: "City Paw Shelter",
    photoUrl: BREED_PHOTOS.BEAGLE,
    vaccinationNotes: "Rabies, DHPPiL & Dewormed",
    healthNotes: "Active, playful, and vet-certified healthy.",
  },
  {
    id: "seed-husky",
    name: "Koda",
    species: "DOG",
    breed: "Siberian Husky",
    age: 3,
    gender: "MALE",
    status: "AVAILABLE",
    location: "Adyar, Chennai",
    shelterName: "Coastal Paws Rescue",
    photoUrl: BREED_PHOTOS["SIBERIAN HUSKY"],
    vaccinationNotes: "Rabies & 7-in-1 Booster",
    healthNotes: "Healthy coat and joints; loves morning walks.",
  },
  {
    id: "seed-persian",
    name: "Luna",
    species: "CAT",
    breed: "Persian",
    age: 2,
    gender: "FEMALE",
    status: "AVAILABLE",
    location: "Velachery, Chennai",
    shelterName: "Whisker Haven",
    photoUrl: BREED_PHOTOS.PERSIAN,
    vaccinationNotes: "FVRCP & Rabies complete",
    healthNotes: "Calm indoor cat; groomed regularly.",
  },
  {
    id: "seed-siamese",
    name: "Milo",
    species: "CAT",
    breed: "Siamese",
    age: 1,
    gender: "MALE",
    status: "AVAILABLE",
    location: "Thiruvanmiyur, Chennai",
    shelterName: "Whisker Haven",
    photoUrl: BREED_PHOTOS.SIAMESE,
    vaccinationNotes: "FVRCP & Rabies complete",
    healthNotes: "Curious, affectionate, and healthy.",
  },
  {
    id: "seed-lop",
    name: "Clover",
    species: "RABBIT",
    breed: "Holland Lop",
    age: 1,
    gender: "FEMALE",
    status: "AVAILABLE",
    location: "Pallavaram, Chennai",
    shelterName: "Tiny Paws Rescue",
    photoUrl: BREED_PHOTOS["HOLLAND LOP"],
    vaccinationNotes: "RHDV checked & dewormed",
    healthNotes: "Loves timothy hay and leafy greens.",
  },
  {
    id: "seed-budgie",
    name: "Kiwi",
    species: "BIRD",
    breed: "Budgie",
    age: 1,
    gender: "MALE",
    status: "AVAILABLE",
    location: "Mylapore, Chennai",
    shelterName: "Feathered Wings Care",
    photoUrl: BREED_PHOTOS.BUDGIE,
    vaccinationNotes: "Avian wellness check completed",
    healthNotes: "Cheerful singer; healthy plumage.",
  },
  {
    id: "seed-mouse",
    name: "Pip",
    species: "MOUSE",
    breed: "Fancy Mouse",
    age: 1,
    gender: "MALE",
    status: "AVAILABLE",
    location: "Tambaram, Chennai",
    shelterName: "Pocket Pets Shelter",
    photoUrl: BREED_PHOTOS["FANCY MOUSE"],
    vaccinationNotes: "Small-animal health check passed",
    healthNotes: "Bright-eyed, active, and easy to handle.",
  },
];

const INITIAL_APPLICATIONS = [
  {
    id: "APP-2041",
    petName: "Luna",
    species: "CAT",
    breed: "Persian",
    shelterName: "Whisker Haven",
    adopterName: "Anurag",
    submittedDate: "2026-12-08",
    status: "IN_REVIEW",
    housingType: "Apartment (Balcony Netted)",
    notes: "Quiet indoor home with dedicated lounge & scratching setup.",
    photoUrl: BREED_PHOTOS.PERSIAN,
    documents: [
      { name: "anurag-id-proof.pdf", type: "Address & ID Proof", verified: true },
      { name: "balcony-net-photo.jpg", type: "Home Environment", verified: true },
    ],
  },
  {
    id: "APP-2038",
    petName: "Clover",
    species: "RABBIT",
    breed: "Holland Lop",
    shelterName: "Tiny Paws Rescue",
    adopterName: "Anurag",
    submittedDate: "2026-12-03",
    status: "APPROVED",
    housingType: "Independent House with Courtyard",
    notes: "Experienced with small mammals and fresh timothy hay diet.",
    photoUrl: BREED_PHOTOS["HOLLAND LOP"],
    documents: [
      { name: "address-verification.pdf", type: "Address & ID Proof", verified: true },
    ],
  },
];

const INITIAL_VAULT_RECORDS = [
  {
    id: "HR-101",
    petName: "Buddy",
    recordType: "VACCINATION",
    title: "Anti-Rabies & DHPPiL Booster",
    details: "Dr. Meera Krishnan • Next booster due Nov 2027",
    date: "2026-11-18",
  },
  {
    id: "HR-102",
    petName: "Buddy",
    recordType: "PRESCRIPTION",
    title: "Monthly Tick & Flea Chewable",
    details: "1 chewable tablet every 30 days with meal",
    date: "2026-12-01",
  },
  {
    id: "HR-103",
    petName: "Buddy",
    recordType: "MEDICAL_HISTORY",
    title: "Annual Wellness & Dental Checkup",
    details: "Healthy weight (26.4 kg), clear ears, clean coat",
    date: "2026-12-05",
  },
];

const INITIAL_WEIGHT_LOGS = [
  { id: 1, petName: "Buddy", weightKg: 25.8, dailyCare: "Morning walk & fetch", observation: "Active appetite", date: "2026-11-10" },
  { id: 2, petName: "Buddy", weightKg: 26.1, dailyCare: "45 min walk + puzzle feeder", observation: "Energetic & playful", date: "2026-11-25" },
  { id: 3, petName: "Buddy", weightKg: 26.4, dailyCare: "Evening park walk", observation: "Vet-certified ideal weight", date: "2026-12-10" },
];

const INITIAL_CARE_PLANS = [
  {
    id: 101,
    petName: "Buddy",
    mealSchedule: "8:00 AM & 7:30 PM",
    foodPreference: "High-protein kibble + boiled pumpkin",
    groomingRoutine: "Brushing 3x/week & ear check",
    reminderNote: "Evening heartworm & coat supplement",
    completed: false,
  },
];

const INITIAL_APPOINTMENTS = [
  {
    id: 501,
    petName: "Buddy",
    adopterName: "Anurag",
    vetName: VET_DIRECTORY[0].name,
    clinic: VET_DIRECTORY[0].clinic,
    date: "2026-12-15",
    slot: "11:00 AM",
    reason: "Routine health & vaccination check",
    status: "CONFIRMED",
  },
];

const APP_STAGES = ["Submitted", "Shelter Review", "Home Check", "Approved"];

function readSyncedShelterPets() {
  const fromSharedKey = readSyncList(SHARED_PETS_KEY, []);
  if (Array.isArray(fromSharedKey) && fromSharedKey.length > 0) {
    return fromSharedKey;
  }
  const fromFallbackKey = readSyncList("pawconnect_shelter_pets", []);
  return Array.isArray(fromFallbackKey) ? fromFallbackKey : [];
}

function resolvePetPhoto(pet, idx = 0) {
  const direct = pet?.photoUrl || pet?.imageUrl || pet?.image || pet?.photo || "";
  if (typeof direct === "string" && direct.trim()) return direct.trim();

  const breedKey = String(pet?.breed || "").trim().toUpperCase();
  if (breedKey && BREED_PHOTOS[breedKey]) return BREED_PHOTOS[breedKey];

  const spKey = String(pet?.species || "DOG").trim().toUpperCase();
  const gallery = SPECIES_GALLERIES[spKey] || [SPECIES_GALLERIES.DEFAULT];
  return gallery[idx % gallery.length];
}

function enrichPet(pet, idx = 0) {
  const nameKey = String(pet?.name || "").trim().toUpperCase();
  const fallback = NAME_DEFAULTS[nameKey] || {
    age: 2,
    location: "Chennai",
    shelterName: "PawConnect Partner Shelter",
    vaccinationNotes: "Core vaccinations & wellness check up to date",
    healthNotes: "Cleared by shelter veterinarian; ready for adoption.",
  };

  return {
    ...pet,
    age: pet?.age !== null && pet?.age !== undefined && String(pet.age).trim() !== "" ? pet.age : fallback.age,
    location: typeof pet?.location === "string" && pet.location.trim() ? pet.location.trim() : fallback.location,
    shelterName: pet?.shelterName || fallback.shelterName,
    vaccinationNotes: pet?.vaccinationNotes || pet?.vaccinations || fallback.vaccinationNotes,
    healthNotes: pet?.healthNotes || pet?.medicalNotes || fallback.healthNotes,
    photoUrl: resolvePetPhoto(pet, idx),
  };
}

function buildFullPetCatalog(apiPets = [], syncedPets = []) {
  const seenIds = new Set();
  const seenPetSignatures = new Set();
  const merged = [];

  const addCandidate = (rawPet, idx) => {
    if (!rawPet || !rawPet.name) return;
    const enriched = enrichPet(rawPet, idx);
    const idKey =
      enriched.id !== null && enriched.id !== undefined && String(enriched.id).trim() !== ""
        ? String(enriched.id).trim().toLowerCase()
        : "";
    const sigKey = [
      String(enriched.name || "").trim().toLowerCase(),
      String(enriched.species || "").trim().toLowerCase(),
      String(enriched.breed || "").trim().toLowerCase(),
    ].join("|");

    if (idKey && seenIds.has(idKey)) return;
    if (seenPetSignatures.has(sigKey)) return;

    if (idKey) seenIds.add(idKey);
    seenPetSignatures.add(sigKey);
    merged.push(enriched);
  };

  // All shelter-registered pets first (synced + API), followed by companion catalog
  (syncedPets || []).forEach((p, idx) => addCandidate(p, idx));
  (apiPets || []).forEach((p, idx) => addCandidate(p, idx + merged.length));
  EXTRA_COMPANIONS.forEach((c, idx) => addCandidate(c, idx + merged.length));

  return merged;
}

function getStageIndex(status) {
  const s = String(status || "").toUpperCase();
  if (s === "APPROVED" || s === "COMPLETED") return 3;
  if (s === "HOME_CHECK") return 2;
  if (s === "IN_REVIEW" || s === "UNDER_REVIEW" || s === "PENDING") return 1;
  return 0;
}

export default function AdopterDashboard({ user, onLogout }) {
  const [activeTab, setActiveTab] = useState("overview");
  const [loading, setLoading] = useState(true);
  const [banner, setBanner] = useState(null);

  const [apiPetsCache, setApiPetsCache] = useState([]);
  const [pets, setPets] = useState(() => buildFullPetCatalog([], readSyncedShelterPets()));
  const [applications, setApplications] = useState(() =>
    readSyncList(SYNC_KEYS.ADOPTIONS, INITIAL_APPLICATIONS)
  );
  const [certificates, setCertificates] = useState(() =>
    readSyncList(SYNC_KEYS.CERTIFICATES, [])
  );
  const [selectedCert, setSelectedCert] = useState(null);
  const [vetPrescriptions, setVetPrescriptions] = useState(() =>
    readSyncList(SYNC_KEYS.PRESCRIPTIONS, [])
  );
  const [vetCertificates, setVetCertificates] = useState(() =>
    readSyncList(SYNC_KEYS.VET_CERTIFICATES, [])
  );
  const [crossNotifications, setCrossNotifications] = useState(() =>
    getNotificationsForRole("ADOPTER")
  );

  const [favorites, setFavorites] = useState([]);
  const [fullViewMap, setFullViewMap] = useState({});
  const [modalFullView, setModalFullView] = useState(true);

  const [petSearch, setPetSearch] = useState("");
  const [speciesFilter, setSpeciesFilter] = useState("ALL");
  const [ageFilter, setAgeFilter] = useState("ALL");
  const [genderFilter, setGenderFilter] = useState("ALL");
  const [locationFilter, setLocationFilter] = useState("ALL");

  const [selectedPet, setSelectedPet] = useState(null);
  const [applyPet, setApplyPet] = useState(null);
  const [applyHousing, setApplyHousing] = useState("Apartment (Pet-Friendly)");
  const [applyNotes, setApplyNotes] = useState("");
  const [submittingApp, setSubmittingApp] = useState(false);

  const [editingApp, setEditingApp] = useState(null);
  const [editAppNotes, setEditAppNotes] = useState("");
  const [viewingApp, setViewingApp] = useState(null);

  const [docAppId, setDocAppId] = useState(() => {
    const initialApps = readSyncList(SYNC_KEYS.ADOPTIONS, INITIAL_APPLICATIONS);
    return initialApps[0]?.id || INITIAL_APPLICATIONS[0].id;
  });
  const [docType, setDocType] = useState("Address & ID Proof");
  const [docFilterAppId, setDocFilterAppId] = useState("ALL");
  const [isDraggingDoc, setIsDraggingDoc] = useState(false);

  const [editingPet, setEditingPet] = useState(null);
  const [editPetNotes, setEditPetNotes] = useState({ nickname: "", careNotes: "" });

  const [weightLogs, setWeightLogs] = useState(INITIAL_WEIGHT_LOGS);
  const [newWeight, setNewWeight] = useState({
    petName: "Buddy",
    weightKg: "",
    dailyCare: "",
    observation: "",
    date: new Date().toISOString().slice(0, 10),
  });

  const [appointments, setAppointments] = useState(() =>
    readSyncList(SYNC_KEYS.APPOINTMENTS, INITIAL_APPOINTMENTS)
  );
  const [bookingForm, setBookingForm] = useState({
    vetName: VET_DIRECTORY[0].name,
    clinic: VET_DIRECTORY[0].clinic,
    petName: "Buddy",
    date: "",
    slot: VET_DIRECTORY[0].slots[0],
    reason: "Routine health & vaccination check",
  });
  const [reschedulingApt, setReschedulingApt] = useState(null);
  const [rescheduleData, setRescheduleData] = useState({ date: "", slot: "11:00 AM" });

  const [healthVaultItems, setHealthVaultItems] = useState(INITIAL_VAULT_RECORDS);
  const [vaultSearch, setVaultSearch] = useState("");
  const [vaultForm, setVaultForm] = useState({
    petName: "Buddy",
    recordType: "VACCINATION",
    title: "",
    details: "",
    date: new Date().toISOString().slice(0, 10),
  });

  const [carePlans, setCarePlans] = useState(INITIAL_CARE_PLANS);
  const [careForm, setCareForm] = useState({
    petName: "Buddy",
    mealSchedule: "8:00 AM & 7:30 PM",
    foodPreference: "",
    groomingRoutine: "Weekly brushing & coat check",
    reminderNote: "",
  });

  const [profileForm, setProfileForm] = useState({
    fullName: user?.fullName || user?.name || "Anurag",
    phone: user?.phone || "",
    address: user?.address || "",
  });

  useEffect(() => {
    setProfileForm((prev) => ({
      fullName: user?.fullName || user?.name || prev.fullName || "Anurag",
      phone: user?.phone || prev.phone || "",
      address: user?.address || prev.address || "",
    }));
  }, [user]);

  useEffect(() => {
    const refreshSyncedStores = () => {
      const latestShelterPets = readSyncedShelterPets();
      setPets((prev) =>
        buildFullPetCatalog(apiPetsCache.length > 0 ? apiPetsCache : prev, latestShelterPets)
      );
      setApplications(readSyncList(SYNC_KEYS.ADOPTIONS, INITIAL_APPLICATIONS));
      setCertificates((prev) => {
        const synced = readSyncList(SYNC_KEYS.CERTIFICATES, null);
        return Array.isArray(synced) ? synced : prev;
      });
      setAppointments(readSyncList(SYNC_KEYS.APPOINTMENTS, INITIAL_APPOINTMENTS));
      setVetPrescriptions(readSyncList(SYNC_KEYS.PRESCRIPTIONS, []));
      setVetCertificates(readSyncList(SYNC_KEYS.VET_CERTIFICATES, []));
      setCrossNotifications(getNotificationsForRole("ADOPTER"));
    };

    refreshSyncedStores();
    window.addEventListener("storage", refreshSyncedStores);
    window.addEventListener("pawconnect-sync", refreshSyncedStores);
    return () => {
      window.removeEventListener("storage", refreshSyncedStores);
      window.removeEventListener("pawconnect-sync", refreshSyncedStores);
    };
  }, [apiPetsCache]);

  useEffect(() => {
    let active = true;
    async function loadAdopterData() {
      setLoading(true);
      try {
        const [petsRes, appsRes, certsRes] = await Promise.allSettled([
          petsAPI.list(),
          adoptionsAPI.list(),
          certificatesAPI.list(),
        ]);
        if (!active) return;

        if (petsRes.status === "fulfilled") {
          const list = Array.isArray(petsRes.value.data)
            ? petsRes.value.data
            : petsRes.value.data?.content || [];
          setApiPetsCache(list);
          setPets(buildFullPetCatalog(list, readSyncedShelterPets()));
        }

        if (appsRes.status === "fulfilled") {
          const list = Array.isArray(appsRes.value.data)
            ? appsRes.value.data
            : appsRes.value.data?.content || [];
          if (list.length > 0) {
            const mapped = list.map((app) => {
              const matched = EXTRA_COMPANIONS.find(
                (c) => c.name.toLowerCase() === String(app.petName || "").toLowerCase()
              );
              return {
                ...app,
                species: app.species || matched?.species || "DOG",
                breed: app.breed || matched?.breed || "Companion Breed",
                shelterName: app.shelterName || matched?.shelterName || "City Paw Shelter",
                submittedDate: app.submittedDate || app.createdAt?.slice(0, 10) || "2026-12-10",
                photoUrl: app.photoUrl || matched?.photoUrl || BREED_PHOTOS["GOLDEN RETRIEVER"],
                documents: Array.isArray(app.documents)
                  ? app.documents
                  : [{ name: "verification-proof.pdf", type: "Address & ID Proof", verified: true }],
              };
            });
            const existingShared = readSyncList(SYNC_KEYS.ADOPTIONS, []);
            const merged = existingShared.length > 0 ? existingShared : mapped;
            setApplications(merged);
            writeSyncList(SYNC_KEYS.ADOPTIONS, merged);
            if (merged[0]?.id) setDocAppId(merged[0].id);
          }
        }

        if (certsRes.status === "fulfilled") {
          const list = Array.isArray(certsRes.value.data)
            ? certsRes.value.data
            : certsRes.value.data?.content || [];
          const existingCerts = readSyncList(SYNC_KEYS.CERTIFICATES, []);
          const combined = [...existingCerts, ...list];
          setCertificates(combined);
        }
      } finally {
        if (active) setLoading(false);
      }
    }
    loadAdopterData();
    return () => {
      active = false;
    };
  }, []);

  // Strict per-user "My Pets": only pets actually adopted by the logged-in user
  const adoptedPets = useMemo(() => {
    const userEmail = String(user?.email || "").trim().toLowerCase();
    const userId = user?.id != null ? String(user.id).trim() : "";
    const adopterNames = new Set(
      [profileForm.fullName, user?.fullName, user?.name, user?.username]
        .map((v) => String(v || "").trim().toLowerCase())
        .filter(Boolean)
    );

    const recordBelongsToCurrentUser = (record) => {
      if (!record) return false;

      const recEmail = String(
        record.ownerEmail ||
          record.adopterEmail ||
          record.applicantEmail ||
          record.email ||
          ""
      )
        .trim()
        .toLowerCase();
      if (userEmail && recEmail) {
        return recEmail === userEmail;
      }

      const recUserId =
        record.ownerId != null
          ? String(record.ownerId).trim()
          : record.adopterId != null
          ? String(record.adopterId).trim()
          : record.applicantId != null
          ? String(record.applicantId).trim()
          : "";
      if (userId && recUserId) {
        return recUserId === userId;
      }

      const recName = String(
        record.ownerName || record.adopterName || record.applicantName || ""
      )
        .trim()
        .toLowerCase();
      if (recName) {
        return adopterNames.has(recName);
      }

      return false;
    };

    const approvedPetNames = new Set();
    const approvedPetIds = new Set();

    (applications || []).forEach((app) => {
      const appStatus = String(app.status || "").toUpperCase();
      const isApproved = appStatus === "APPROVED" || appStatus === "ADOPTED";
      if (!isApproved) return;

      const hasExplicitOwner = Boolean(
        app.adopterEmail ||
          app.applicantEmail ||
          app.adopterId != null ||
          app.applicantId != null ||
          app.adopterName ||
          app.applicantName
      );

      if (hasExplicitOwner && !recordBelongsToCurrentUser(app)) {
        return;
      }

      if (app.petId != null) approvedPetIds.add(String(app.petId));
      if (app.petName) {
        approvedPetNames.add(String(app.petName).trim().toLowerCase());
      }
    });

    (certificates || []).forEach((cert) => {
      const certType = String(cert.type || "ADOPTION_CERTIFICATE").toUpperCase();
      if (!certType.includes("ADOPTION")) return;

      const hasExplicitAdopter = Boolean(
        cert.adopterEmail || cert.ownerEmail || cert.adopterId != null || cert.adopterName || cert.ownerName
      );
      if (hasExplicitAdopter && !recordBelongsToCurrentUser(cert)) {
        return;
      }

      if (cert.petId != null) approvedPetIds.add(String(cert.petId));
      if (cert.petName) {
        approvedPetNames.add(String(cert.petName).trim().toLowerCase());
      }
    });

    const seen = new Set();
    return pets
      .filter((p) => {
        const directOwnerMatch =
          (p.ownerEmail || p.adopterEmail || p.ownerId != null || p.adopterId != null || p.ownerName || p.adopterName) &&
          recordBelongsToCurrentUser(p);
        const approvedIdMatch = p.id != null && approvedPetIds.has(String(p.id));
        const approvedNameMatch =
          p.name && approvedPetNames.has(String(p.name).trim().toLowerCase());

        if (!directOwnerMatch && !approvedIdMatch && !approvedNameMatch) {
          return false;
        }

        const dedupKey = `${String(p.id || "")}|${String(p.name || "").trim().toLowerCase()}`;
        if (seen.has(dedupKey)) return false;
        seen.add(dedupKey);
        return true;
      })
      .map((p) => ({
        ...p,
        status: p.status === "AVAILABLE" ? "ADOPTED" : p.status || "ADOPTED",
      }));
  }, [pets, applications, certificates, user, profileForm.fullName]);

  const activeApplicationsCount = useMemo(
    () =>
      applications.filter((a) =>
        ["PENDING", "IN_REVIEW", "UNDER_REVIEW", "APPROVED", "SUBMITTED"].includes(
          String(a.status || "").toUpperCase()
        )
      ).length,
    [applications]
  );

  const upcomingAppointmentsCount = useMemo(
    () =>
      appointments.filter((a) =>
        ["PENDING", "CONFIRMED"].includes(String(a.status || "").toUpperCase())
      ).length,
    [appointments]
  );

  const pendingRemindersCount = useMemo(
    () => carePlans.filter((c) => !c.completed).length,
    [carePlans]
  );

  const allCertificates = useMemo(() => {
    const adopterLabel = profileForm.fullName || user?.fullName || user?.name || "Anurag";

    const shelterCerts = (certificates || []).map((c, idx) => {
      const certCode = c.certificateNumber || c.id || `PAWCERT-${idx + 1}`;
      return {
        id: String(certCode),
        certificateNumber: String(certCode),
        title: c.title || `PawCert Official Adoption Certificate — ${c.petName || "Companion"}`,
        petName: c.petName || "Companion",
        adopterName: c.adopterName || adopterLabel,
        shelterName: c.shelterName || c.issuedBy || "City Paw Shelter & Rescue",
        issuedBy: c.issuedBy || c.shelterName || "City Paw Shelter & Rescue",
        issuedDate: c.issuedDate || c.createdAt || new Date().toISOString().slice(0, 10),
        type: c.type || "ADOPTION_CERTIFICATE",
        notes: c.notes || "Verified adoption & care certificate",
        status: c.status || "ISSUED",
      };
    });

    const clinicCerts = (vetCertificates || []).map((vc, idx) => {
      const certCode = vc.id || vc.certificateNumber || `VETCERT-${idx + 1}`;
      return {
        id: String(certCode),
        certificateNumber: String(certCode),
        title:
          vc.title ||
          `${vc.petName || "Companion"} — ${vc.certificateType || "Fit-to-Travel & Vaccination Clearance"}`,
        petName: vc.petName || "Companion",
        adopterName: vc.ownerName || vc.adopterName || adopterLabel,
        shelterName: vc.vetName || vc.clinic || "Veterinary Clinic",
        issuedBy: vc.vetName || vc.clinic || "Veterinary Clinic",
        issuedDate: vc.issuedDate || vc.date || new Date().toISOString().slice(0, 10),
        type: "VET_HEALTH_CERTIFICATE",
        notes: vc.notes || vc.diagnosis || "Cleared by licensed veterinarian",
        status: vc.status || "CERTIFIED_FIT",
      };
    });

    const seenIds = new Set();
    const seenCertKeys = new Set();
    const deduped = [];

    for (const item of [...shelterCerts, ...clinicCerts]) {
      const idKey = String(item.certificateNumber || item.id || "")
        .trim()
        .toUpperCase();
      if (idKey && seenIds.has(idKey)) continue;

      const uniqueCertKey = [
        String(item.type || "CERTIFICATE").trim().toUpperCase(),
        String(item.petName || "").trim().toUpperCase(),
        String(item.title || "").trim().toUpperCase(),
      ].join("|");

      if (seenCertKeys.has(uniqueCertKey)) continue;
      seenCertKeys.add(uniqueCertKey);

      if (idKey) seenIds.add(idKey);
      deduped.push(item);
    }

    return deduped;
  }, [certificates, vetCertificates, profileForm.fullName, user]);

  const handleDownloadCertificate = (cert, e) => {
    if (e) e.stopPropagation();
    const content = [
      "PAWCONNECT — OFFICIAL CERTIFICATE",
      "=================================",
      `Certificate ID: ${cert.certificateNumber || cert.id}`,
      `Type: ${String(cert.type || "CERTIFICATE").replace("_", " ")}`,
      `Title: ${cert.title}`,
      `Pet Name: ${cert.petName}`,
      `Guardian / Adopter: ${cert.adopterName || profileForm.fullName || "Anurag"}`,
      `Issued By: ${cert.issuedBy || cert.shelterName || "PawConnect"}`,
      `Issued Date: ${cert.issuedDate}`,
      `Notes: ${cert.notes || "Verified"}`,
    ].join("\n");

    const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${(cert.certificateNumber || cert.id)
      .toString()
      .toLowerCase()}-certificate.txt`;
    link.click();
    URL.revokeObjectURL(url);
    setBanner({
      type: "success",
      text: `Downloaded certificate ${cert.certificateNumber || cert.id} for ${cert.petName}.`,
    });
  };

  const notifications = useMemo(() => {
    const items = [];
    crossNotifications.forEach((cn) => {
      items.push({
        id: cn.id,
        title: cn.title,
        detail: `${cn.detail} (${cn.createdAt})`,
        read: cn.read,
      });
    });
    applications.forEach((app) => {
      items.push({
        id: `app-${app.id}`,
        title: `Application ${app.id} — ${app.status || "IN_REVIEW"}`,
        detail: `${app.petName} (${app.shelterName || "City Paw Shelter"})`,
        read: true,
      });
    });
    appointments.forEach((apt) => {
      items.push({
        id: `apt-${apt.id}`,
        title: `Vet Visit: ${apt.petName} (${apt.status})`,
        detail: `${apt.date} at ${apt.slot} — ${apt.vetName}`,
        read: true,
      });
    });
    carePlans
      .filter((c) => !c.completed && c.reminderNote)
      .forEach((c) => {
        items.push({
          id: `care-${c.id}`,
          title: `PawAlert Reminder: ${c.petName}`,
          detail: c.reminderNote,
          read: true,
        });
      });
    return items;
  }, [crossNotifications, applications, appointments, carePlans]);

  const filteredPets = useMemo(() => {
    return pets.filter((pet) => {
      const q = petSearch.trim().toLowerCase();
      if (q) {
        const match = [pet.name, pet.breed, pet.location, pet.species, pet.shelterName]
          .filter(Boolean)
          .some((v) => String(v).toLowerCase().includes(q));
        if (!match) return false;
      }
      if (speciesFilter !== "ALL" && String(pet.species || "").toUpperCase() !== speciesFilter) {
        return false;
      }
      if (ageFilter !== "ALL") {
        const ageNum = Number(pet.age);
        if (!Number.isNaN(ageNum)) {
          if (ageFilter === "YOUNG" && ageNum > 1) return false;
          if (ageFilter === "ADULT" && (ageNum <= 1 || ageNum > 7)) return false;
          if (ageFilter === "SENIOR" && ageNum <= 7) return false;
        }
      }
      if (genderFilter !== "ALL" && String(pet.gender || "").toUpperCase() !== genderFilter) {
        return false;
      }
      if (
        locationFilter !== "ALL" &&
        String(pet.location || "").toLowerCase() !== locationFilter.toLowerCase()
      ) {
        return false;
      }
      return true;
    });
  }, [pets, petSearch, speciesFilter, ageFilter, genderFilter, locationFilter]);

  const uniqueLocations = useMemo(
    () => Array.from(new Set(pets.map((p) => p.location).filter(Boolean))),
    [pets]
  );

  const toggleFavorite = (petId) => {
    setFavorites((prev) =>
      prev.includes(petId) ? prev.filter((id) => id !== petId) : [...prev, petId]
    );
  };

  const handleApplyAdoption = async (e) => {
    e.preventDefault();
    if (!applyPet) return;
    setSubmittingApp(true);

    const adopterLabel = profileForm.fullName || user?.username || "Adopter";
    const newApp = {
      id: `APP-${Math.floor(2100 + Math.random() * 899)}`,
      petId: applyPet.id,
      petName: applyPet.name,
      species: applyPet.species || "DOG",
      breed: applyPet.breed || "Companion Breed",
      shelterName: applyPet.shelterName || "City Paw Shelter",
      adopterName: adopterLabel,
      adopterEmail: user?.email || "",
      adopterId: user?.id ?? null,
      submittedDate: new Date().toISOString().slice(0, 10),
      housingType: applyHousing,
      notes: applyNotes.trim() || "Ready to provide a loving, safe home.",
      status: "IN_REVIEW",
      photoUrl: applyPet.photoUrl || resolvePetPhoto(applyPet),
      documents: [],
    };

    try {
      await adoptionsAPI.create({
        petId: applyPet.id,
        petName: applyPet.name,
        notes: newApp.notes,
      });
    } catch {
      // Keep optimistic application in UI
    }

    const updatedApps = [newApp, ...applications];
    setApplications(updatedApps);
    writeSyncList(SYNC_KEYS.ADOPTIONS, updatedApps);
    setDocAppId(newApp.id);

    pushCrossNotification({
      targetRole: "SHELTER",
      title: `New Adoption Application (${newApp.id})`,
      detail: `${adopterLabel} applied to adopt ${applyPet.name} (${applyPet.breed || "Companion"})`,
      tab: "applications",
      category: "Adoption",
    });

    setBanner({
      type: "success",
      text: `Application ${newApp.id} submitted for ${applyPet.name} and sent to ${newApp.shelterName}.`,
    });
    setApplyPet(null);
    setApplyNotes("");
    setSubmittingApp(false);
    setActiveTab("applications");
  };

  const attachPawDocFile = (fileOrName, overrideType = docType, overrideAppId = docAppId) => {
    const cleanName =
      typeof fileOrName === "string" ? fileOrName.trim() : fileOrName?.name || "";
    if (!cleanName) return;

    const targetApp = applications.find((a) => a.id === overrideAppId) || applications[0];
    if (!targetApp) return;

    const updatedApps = applications.map((a) =>
      a.id === targetApp.id
        ? {
            ...a,
            documents: [
              ...(a.documents || []),
              {
                name: cleanName,
                type: overrideType,
                verified: false,
                uploadedAt: new Date().toISOString().slice(0, 10),
              },
            ],
          }
        : a
    );

    setApplications(updatedApps);
    writeSyncList(SYNC_KEYS.ADOPTIONS, updatedApps);

    pushCrossNotification({
      targetRole: "SHELTER",
      title: `New PawDoc Uploaded (${targetApp.id})`,
      detail: `${profileForm.fullName || "Adopter"} attached "${cleanName}" (${overrideType}) for ${targetApp.petName}`,
      tab: "applications",
      category: "PawDocs",
    });

    setBanner({
      type: "success",
      text: `"${cleanName}" attached to ${targetApp.id} (${targetApp.petName}) & sent for shelter review.`,
    });
  };

  const handleRemovePawDoc = (appId, docIndex) => {
    const updatedApps = applications.map((a) =>
      a.id === appId
        ? {
            ...a,
            documents: (a.documents || []).filter((_, idx) => idx !== docIndex),
          }
        : a
    );
    setApplications(updatedApps);
    writeSyncList(SYNC_KEYS.ADOPTIONS, updatedApps);
    setBanner({ type: "success", text: "Document removed from application." });
  };

  const handleSaveEditedApplication = async (e) => {
    e.preventDefault();
    if (!editingApp) return;
    try {
      await adoptionsAPI.updateStatus(editingApp.id, { notes: editAppNotes.trim() });
    } catch {
      // Keep UI updated
    }
    const updatedApps = applications.map((a) =>
      a.id === editingApp.id ? { ...a, notes: editAppNotes.trim() } : a
    );
    setApplications(updatedApps);
    writeSyncList(SYNC_KEYS.ADOPTIONS, updatedApps);

    pushCrossNotification({
      targetRole: "SHELTER",
      title: `Application Notes Updated (${editingApp.id})`,
      detail: `${profileForm.fullName || "Adopter"} updated caregiving notes for ${editingApp.petName}`,
      tab: "applications",
      category: "Adoption",
    });

    setBanner({ type: "success", text: `Updated application ${editingApp.id}.` });
    setEditingApp(null);
  };

  const handleSavePetCareDetails = (e) => {
    e.preventDefault();
    if (!editingPet) return;
    setPets((prev) =>
      prev.map((p) =>
        p.id === editingPet.id
          ? { ...p, nickname: editPetNotes.nickname, careNotes: editPetNotes.careNotes }
          : p
      )
    );
    setBanner({ type: "success", text: `Updated care notes for ${editingPet.name}.` });
    setEditingPet(null);
  };

  const handleAddWeightLog = (e) => {
    e.preventDefault();
    if (!newWeight.petName.trim() || !newWeight.weightKg) return;
    setWeightLogs((prev) => [
      ...prev,
      {
        id: Date.now(),
        petName: newWeight.petName.trim(),
        weightKg: Number(newWeight.weightKg),
        dailyCare: newWeight.dailyCare.trim() || "Regular walks & play",
        observation: newWeight.observation.trim() || "Healthy & active",
        date: newWeight.date,
      },
    ]);
    setNewWeight((prev) => ({ ...prev, weightKg: "", dailyCare: "", observation: "" }));
    setBanner({ type: "success", text: "Recorded new weight log." });
  };

  const handleBookAppointment = (e) => {
    e.preventDefault();
    if (!bookingForm.petName.trim() || !bookingForm.date) return;
    const adopterLabel = profileForm.fullName || user?.username || "Adopter";
    const matchedVet = VET_DIRECTORY.find(
      (v) => v.name.toLowerCase() === bookingForm.vetName.trim().toLowerCase()
    );
    const newApt = {
      id: Date.now(),
      ...bookingForm,
      vetName: bookingForm.vetName.trim() || VET_DIRECTORY[0].name,
      clinic: bookingForm.clinic.trim() || matchedVet?.clinic || "Veterinary Clinic",
      adopterName: adopterLabel,
      status: "CONFIRMED",
    };
    const updatedApts = [newApt, ...appointments];
    setAppointments(updatedApts);
    writeSyncList(SYNC_KEYS.APPOINTMENTS, updatedApts);

    pushCrossNotification({
      targetRole: "VET",
      title: `New Appointment Booked — ${bookingForm.petName}`,
      detail: `${adopterLabel} booked ${bookingForm.date} at ${bookingForm.slot} (${bookingForm.reason})`,
      tab: "appointments",
      category: "Appointment",
    });

    setBanner({
      type: "success",
      text: `Appointment booked for ${bookingForm.petName} with ${newApt.vetName}.`,
    });
    setBookingForm((prev) => ({ ...prev, date: "" }));
  };

  const handleRescheduleSubmit = (e) => {
    e.preventDefault();
    if (!reschedulingApt || !rescheduleData.date) return;
    const updatedApts = appointments.map((a) =>
      a.id === reschedulingApt.id
        ? { ...a, date: rescheduleData.date, slot: rescheduleData.slot, status: "CONFIRMED" }
        : a
    );
    setAppointments(updatedApts);
    writeSyncList(SYNC_KEYS.APPOINTMENTS, updatedApts);

    pushCrossNotification({
      targetRole: "VET",
      title: `Appointment Rescheduled — ${reschedulingApt.petName}`,
      detail: `Moved to ${rescheduleData.date} at ${rescheduleData.slot}`,
      tab: "appointments",
      category: "Appointment",
    });

    setBanner({ type: "success", text: `Rescheduled appointment for ${reschedulingApt.petName}.` });
    setReschedulingApt(null);
  };

  const handleCancelAppointment = (id) => {
    const target = appointments.find((a) => a.id === id);
    const updatedApts = appointments.map((a) =>
      a.id === id ? { ...a, status: "CANCELLED" } : a
    );
    setAppointments(updatedApts);
    writeSyncList(SYNC_KEYS.APPOINTMENTS, updatedApts);

    if (target) {
      pushCrossNotification({
        targetRole: "VET",
        title: `Appointment Cancelled — ${target.petName}`,
        detail: `${target.date} at ${target.slot} was cancelled by adopter`,
        tab: "appointments",
        category: "Appointment",
      });
    }
  };

  const handleAddVaultRecord = (e) => {
    e.preventDefault();
    if (!vaultForm.petName.trim() || !vaultForm.title.trim()) return;
    setHealthVaultItems((prev) => [
      {
        id: `HR-${Math.floor(200 + Math.random() * 799)}`,
        ...vaultForm,
        details: vaultForm.details.trim() || "Logged in Digital Pet Health Vault.",
      },
      ...prev,
    ]);
    setVaultForm((prev) => ({ ...prev, title: "", details: "" }));
    setBanner({ type: "success", text: "Added record to Digital Pet Health Vault." });
  };

  const handleDownloadVaultRecord = (item) => {
    const content = [
      "PawConnect Digital Pet Health Record",
      "----------------------------------",
      `Record ID: ${item.id}`,
      `Pet: ${item.petName}`,
      `Type: ${item.recordType}`,
      `Date: ${item.date}`,
      `Title: ${item.title}`,
      `Details: ${item.details || "N/A"}`,
    ].join("\n");
    const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${item.petName.toLowerCase()}-${item.id}-health-record.txt`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleAddCarePlan = (e) => {
    e.preventDefault();
    if (!careForm.petName.trim()) return;
    setCarePlans((prev) => [{ id: Date.now(), ...careForm, completed: false }, ...prev]);
    setCareForm((prev) => ({ ...prev, foodPreference: "", reminderNote: "" }));
    setBanner({ type: "success", text: "Saved nutrition & care routine." });
  };

  const handleSaveProfile = (e) => {
    e.preventDefault();
    const existing = JSON.parse(localStorage.getItem("pawconnect_user") || "{}");
    localStorage.setItem("pawconnect_user", JSON.stringify({ ...existing, ...profileForm }));
    setBanner({ type: "success", text: "Profile details saved." });
  };

  const statsCards = [
    {
      label: "Adopted Pets",
      value: adoptedPets.length,
      sub: `${pets.length} total pets in shelter directory`,
      icon: Heart,
      color: "bg-blue-50 text-[#2563EB]",
    },
    {
      label: "Active Adoption Applications",
      value: activeApplicationsCount,
      sub: `${applications.length} total submitted`,
      icon: FileText,
      color: "bg-emerald-50 text-[#10B981]",
    },
    {
      label: "Upcoming Vet Appointments",
      value: upcomingAppointmentsCount,
      sub: `${appointments.length} total scheduled`,
      icon: Stethoscope,
      color: "bg-indigo-50 text-[#172554]",
    },
    {
      label: "Pending Healthcare Reminders",
      value: pendingRemindersCount,
      sub: "PawAlert care & feeding tasks",
      icon: Bell,
      color: "bg-amber-50 text-[#F59E0B]",
    },
  ];

  const vaultCombinedRows = useMemo(() => {
    const rxRows = vetPrescriptions.map((rx, idx) => ({
      id: rx.id || `rx-${idx + 1}`,
      petName: rx.petName || "Pet",
      recordType: "PRESCRIPTION",
      date: rx.date || new Date().toISOString().slice(0, 10),
      title: rx.medicineName || rx.medication || rx.title || "Veterinary Prescription",
      details: `${rx.dosage || ""} • ${rx.vetName || "Veterinarian"}`,
    }));

    const certRows = allCertificates.map((c, idx) => ({
      id: c.id || `cert-${idx + 1}`,
      petName: c.petName || "Pet",
      recordType: c.type || "CERTIFICATE",
      date: c.issuedDate || "—",
      title: c.title || "Official PawConnect Certificate",
      details: `${c.notes || "Verified certificate"} • Issued by ${c.issuedBy || "PawConnect"}`,
    }));

    const all = [...healthVaultItems, ...rxRows, ...certRows];
    const q = vaultSearch.trim().toLowerCase();
    if (!q) return all;
    return all.filter((r) =>
      [r.petName, r.recordType, r.title, r.details]
        .filter(Boolean)
        .some((v) => String(v).toLowerCase().includes(q))
    );
  }, [healthVaultItems, vetPrescriptions, allCertificates, vaultSearch]);

  return (
    <DashboardLayout
      roleTitle="Adopter Portal"
      navItems={NAV_ITEMS}
      activeTab={activeTab}
      onSelectTab={(tab) => {
        setActiveTab(tab);
        if (tab === "notifications") {
          markRoleNotificationsRead("ADOPTER");
          setCrossNotifications(getNotificationsForRole("ADOPTER"));
        }
      }}
      user={{ ...user, ...profileForm }}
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
        <LoadingSpinner label="Loading adopter workspace..." />
      ) : (
        <>
          {activeTab === "overview" && (
            <div className="space-y-6">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h1 className="text-2xl font-bold text-[#172554]">
                    Welcome back, {profileForm.fullName || user?.username || "Adopter"}
                  </h1>
                  <p className="text-sm text-[#64748B]">
                    Manage adoption applications, pet wellness, vet appointments, health vault records, and PawAlert reminders.
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => setActiveTab("browse-pets")}
                    className="pc-btn-primary px-4 py-2 text-sm"
                  >
                    Browse Pets
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab("vet-appointments")}
                    className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
                  >
                    Book Vet Appointment
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                {statsCards.map((card) => {
                  const Icon = card.icon;
                  return (
                    <div key={card.label} className="pc-card p-5">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold uppercase tracking-wider text-[#64748B]">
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

              <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                <div className="pc-card p-5">
                  <div className="flex items-center justify-between mb-4">
                    <h2 className="text-base font-semibold text-[#172554]">
                      Recent Adoption Applications
                    </h2>
                    <button
                      type="button"
                      onClick={() => setActiveTab("applications")}
                      className="text-xs font-medium text-[#2563EB] hover:underline"
                    >
                      Manage all
                    </button>
                  </div>
                  <div className="space-y-3">
                    {applications.slice(0, 4).map((app) => (
                      <div
                        key={app.id}
                        className="flex items-center justify-between rounded-lg border border-slate-100 bg-[#F4F7FC] p-3"
                      >
                        <div className="flex items-center gap-3">
                          <img
                            src={app.photoUrl || BREED_PHOTOS["GOLDEN RETRIEVER"]}
                            alt={app.petName}
                            className="h-10 w-10 rounded-lg object-cover"
                          />
                          <div>
                            <p className="text-sm font-semibold text-[#1E293B]">
                              {app.petName}
                            </p>
                            <p className="text-xs text-[#64748B]">
                              {app.id} • {app.shelterName}
                            </p>
                          </div>
                        </div>
                        <StatusBadge status={app.status || "IN_REVIEW"} />
                      </div>
                    ))}
                  </div>
                </div>

                <div className="pc-card p-5">
                  <div className="flex items-center justify-between mb-4">
                    <h2 className="text-base font-semibold text-[#172554]">
                      Upcoming Appointments &amp; PawAlert Reminders
                    </h2>
                    <button
                      type="button"
                      onClick={() => setActiveTab("nutrition")}
                      className="text-xs font-medium text-[#2563EB] hover:underline"
                    >
                      Care planner
                    </button>
                  </div>
                  <div className="space-y-3">
                    {appointments.slice(0, 2).map((apt) => (
                      <div
                        key={apt.id}
                        className="flex items-center justify-between rounded-lg border border-slate-100 bg-[#F4F7FC] p-3 text-xs"
                      >
                        <div>
                          <p className="font-semibold text-[#1E293B]">
                            {apt.petName} — {apt.vetName}
                          </p>
                          <p className="text-[#64748B]">
                            {apt.date} at {apt.slot}
                          </p>
                        </div>
                        <StatusBadge status={apt.status} />
                      </div>
                    ))}
                    {carePlans.slice(0, 2).map((plan) => (
                      <div
                        key={plan.id}
                        className="flex items-center justify-between rounded-lg border border-slate-100 bg-[#F4F7FC] p-3 text-xs"
                      >
                        <div>
                          <p className="font-semibold text-[#1E293B]">
                            {plan.petName} ({plan.mealSchedule})
                          </p>
                          <p className="text-[#64748B]">
                            {plan.reminderNote || plan.groomingRoutine}
                          </p>
                        </div>
                        <span className="rounded-full bg-[#EFF6FF] px-2 py-0.5 font-medium text-[#2563EB]">
                          PawAlert
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === "browse-pets" && (
            <div className="space-y-6">
              <div className="rounded-2xl border border-slate-200 bg-white p-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="space-y-1">
                  <div className="inline-flex items-center gap-1.5 rounded-full bg-[#EFF6FF] px-3 py-1 text-xs font-semibold text-[#2563EB]">
                    <Sparkles className="h-3.5 w-3.5" />
                    <span>Shelter Companion Directory</span>
                  </div>
                  <h1 className="text-2xl font-bold text-[#172554]">Browse Pets</h1>
                  <p className="text-sm text-[#64748B]">
                    Explore all shelter-registered pets—search by name, breed, or shelter, filter by species, age, gender, or location, and apply.
                  </p>
                </div>
                <div className="rounded-xl border border-slate-200 bg-[#F4F7FC] px-4 py-2.5 text-xs font-semibold text-[#172554] self-start sm:self-auto">
                  Showing {filteredPets.length} of {pets.length} shelter pets
                </div>
              </div>

              <div className="pc-card p-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
                <input
                  type="text"
                  value={petSearch}
                  onChange={(e) => setPetSearch(e.target.value)}
                  placeholder="Search name, breed, or shelter..."
                  className="pc-input"
                />
                <select
                  value={speciesFilter}
                  onChange={(e) => setSpeciesFilter(e.target.value)}
                  className="pc-input"
                >
                  <option value="ALL">All Species</option>
                  <option value="DOG">Dog</option>
                  <option value="CAT">Cat</option>
                  <option value="RABBIT">Rabbit</option>
                  <option value="BIRD">Bird</option>
                  <option value="MOUSE">Mouse</option>
                </select>
                <select
                  value={ageFilter}
                  onChange={(e) => setAgeFilter(e.target.value)}
                  className="pc-input"
                >
                  <option value="ALL">All Ages</option>
                  <option value="YOUNG">Young (0–1 yr)</option>
                  <option value="ADULT">Adult (2–7 yrs)</option>
                  <option value="SENIOR">Senior (8+ yrs)</option>
                </select>
                <select
                  value={genderFilter}
                  onChange={(e) => setGenderFilter(e.target.value)}
                  className="pc-input"
                >
                  <option value="ALL">All Genders</option>
                  <option value="MALE">Male</option>
                  <option value="FEMALE">Female</option>
                </select>
                <select
                  value={locationFilter}
                  onChange={(e) => setLocationFilter(e.target.value)}
                  className="pc-input"
                >
                  <option value="ALL">All Locations</option>
                  {uniqueLocations.map((loc) => (
                    <option key={loc} value={loc}>
                      {loc}
                    </option>
                  ))}
                </select>
              </div>

              {filteredPets.length === 0 ? (
                <EmptyState
                  title="No matching pets"
                  description="Clear or adjust your filters to see shelter-registered pets."
                  actionLabel="Reset Filters"
                  onAction={() => {
                    setPetSearch("");
                    setSpeciesFilter("ALL");
                    setAgeFilter("ALL");
                    setGenderFilter("ALL");
                    setLocationFilter("ALL");
                  }}
                />
              ) : (
                <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
                  {filteredPets.map((pet, idx) => {
                    const key = pet.id || `${pet.name}-${idx}`;
                    const isFav = favorites.includes(pet.id);
                    const isFull = fullViewMap[key] !== false;
                    const statusVal = pet.status || pet.adoptionStatus || "AVAILABLE";
                    const photo = resolvePetPhoto(pet, idx);

                    return (
                      <div
                        key={key}
                        className="pc-card overflow-hidden flex flex-col justify-between transition-all hover:border-blue-300 hover:shadow-md"
                      >
                        <div>
                          <div
                            className={`relative h-60 w-full bg-slate-100 overflow-hidden ${
                              isFull ? "flex items-center justify-center p-2" : ""
                            }`}
                          >
                            <img
                              src={photo}
                              alt={pet.name}
                              onError={(e) => {
                                e.currentTarget.onerror = null;
                                e.currentTarget.src = SPECIES_GALLERIES.DEFAULT;
                              }}
                              className={
                                isFull
                                  ? "h-full w-full object-contain rounded-lg transition-all duration-300"
                                  : "h-full w-full object-cover object-top transition-all duration-300"
                              }
                            />

                            <span className="absolute top-3 left-3 rounded-full bg-slate-900/75 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wide text-white">
                              {pet.species || "Companion"}
                            </span>

                            <div className="absolute top-3 right-3">
                              <StatusBadge status={statusVal} />
                            </div>

                            <button
                              type="button"
                              onClick={() =>
                                setFullViewMap((prev) => ({ ...prev, [key]: !isFull }))
                              }
                              className="absolute bottom-3 right-3 inline-flex items-center gap-1 rounded-full bg-white/95 px-2.5 py-1 text-[11px] font-semibold text-[#172554] shadow-2xs border border-slate-200 hover:bg-white"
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

                          <div className="p-5">
                            <div className="flex items-baseline justify-between gap-2">
                              <h3 className="text-lg font-bold text-[#172554]">
                                {pet.name}
                              </h3>
                              <span className="rounded-md bg-[#EFF6FF] px-2 py-0.5 text-xs font-semibold text-[#2563EB]">
                                {pet.breed || "Mixed Breed"}
                              </span>
                            </div>
                            <p className="mt-1 text-xs text-[#64748B]">
                              {pet.age ?? 2} yrs • {pet.gender || "—"}
                              {pet.shelterName ? ` • ${pet.shelterName}` : ""}
                            </p>
                            {pet.location && (
                              <p className="mt-2.5 flex items-center gap-1.5 text-xs text-[#64748B]">
                                <MapPin className="h-3.5 w-3.5 text-[#2563EB]" />
                                {pet.location}
                              </p>
                            )}
                          </div>
                        </div>

                        <div className="flex items-center justify-between border-t border-slate-100 px-5 py-3.5 bg-slate-50/70">
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => {
                                setModalFullView(isFull);
                                setSelectedPet(pet);
                              }}
                              className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-[#172554] hover:bg-slate-50"
                            >
                              View Details
                            </button>
                            <button
                              type="button"
                              onClick={() => setApplyPet(pet)}
                              className="pc-btn-primary px-3.5 py-1.5 text-xs"
                            >
                              Apply
                            </button>
                          </div>
                          <button
                            type="button"
                            onClick={() => toggleFavorite(pet.id)}
                            aria-label="Save favorite"
                            className={`rounded-lg p-2 border transition-colors ${
                              isFav
                                ? "border-red-200 bg-red-50 text-[#EF4444]"
                                : "border-slate-200 bg-white text-slate-400 hover:text-red-500"
                            }`}
                          >
                            <Heart className={`h-4 w-4 ${isFav ? "fill-current" : ""}`} />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {activeTab === "applications" && (
            <div className="space-y-6">
              <div className="rounded-2xl border border-slate-200 bg-white p-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="space-y-1">
                  <div className="inline-flex items-center gap-1.5 rounded-full bg-[#EFF6FF] px-3 py-1 text-xs font-semibold text-[#2563EB]">
                    <Sparkles className="h-3.5 w-3.5" />
                    <span>Adoption &amp; Verification Hub</span>
                  </div>
                  <h1 className="text-2xl font-bold text-[#172554]">
                    My Adoption Applications &amp; PawDocs
                  </h1>
                  <p className="text-sm text-[#64748B]">
                    Track shelter review milestones, edit permitted application details, and upload verification documents.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setApplyPet(pets[0] || EXTRA_COMPANIONS[0])}
                  className="pc-btn-primary inline-flex items-center gap-2 px-4 py-2.5 text-sm self-start sm:self-auto"
                >
                  <Plus className="h-4 w-4" />
                  <span>New Application</span>
                </button>
              </div>

              <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
                <div className="pc-card p-4">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-[#64748B]">
                    Total Applications
                  </p>
                  <p className="mt-1.5 text-2xl font-bold text-[#172554]">
                    {applications.length}
                  </p>
                </div>
                <div className="pc-card p-4">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-[#64748B]">
                    In Shelter Review
                  </p>
                  <p className="mt-1.5 text-2xl font-bold text-[#2563EB]">
                    {
                      applications.filter((a) =>
                        ["PENDING", "IN_REVIEW", "UNDER_REVIEW", "SUBMITTED"].includes(
                          String(a.status || "").toUpperCase()
                        )
                      ).length
                    }
                  </p>
                </div>
                <div className="pc-card p-4">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-[#64748B]">
                    Approved
                  </p>
                  <p className="mt-1.5 text-2xl font-bold text-[#059669]">
                    {
                      applications.filter(
                        (a) => String(a.status || "").toUpperCase() === "APPROVED"
                      ).length
                    }
                  </p>
                </div>
                <div className="pc-card p-4">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-[#64748B]">
                    Uploaded PawDocs
                  </p>
                  <p className="mt-1.5 text-2xl font-bold text-[#172554]">
                    {applications.reduce((sum, a) => sum + (a.documents?.length || 0), 0)}
                  </p>
                </div>
              </div>

              <div className="space-y-4">
                {applications.map((app) => {
                  const stageIdx = getStageIndex(app.status);
                  return (
                    <div
                      key={app.id}
                      className="pc-card p-5 space-y-4 transition-all hover:border-blue-300"
                    >
                      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                        <div className="flex items-center gap-4">
                          <img
                            src={app.photoUrl || BREED_PHOTOS["GOLDEN RETRIEVER"]}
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
                              {app.breed && (
                                <span className="rounded-md bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-700">
                                  {app.breed}
                                </span>
                              )}
                              <StatusBadge status={app.status || "IN_REVIEW"} />
                            </div>
                            <p className="mt-1 text-xs text-[#64748B]">
                              {app.shelterName || "City Paw Shelter"} • Submitted{" "}
                              {app.submittedDate || "2026-12-10"}
                            </p>
                            {app.notes && (
                              <p className="mt-1 text-xs text-slate-700">{app.notes}</p>
                            )}
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-2 self-start lg:self-auto">
                          <button
                            type="button"
                            onClick={() => setViewingApp(app)}
                            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-[#172554] hover:bg-slate-50"
                          >
                            <Eye className="h-3.5 w-3.5" />
                            <span>View Summary</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setEditingApp(app);
                              setEditAppNotes(app.notes || "");
                            }}
                            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-[#172554] hover:bg-slate-50"
                          >
                            <Edit3 className="h-3.5 w-3.5" />
                            <span>Edit Details</span>
                          </button>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 pt-3 border-t border-slate-100">
                        {APP_STAGES.map((stage, i) => {
                          const completed = i <= stageIdx;
                          return (
                            <div
                              key={stage}
                              className={`flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium ${
                                completed
                                  ? "bg-[#EFF6FF] text-[#172554]"
                                  : "bg-slate-50 text-slate-400"
                              }`}
                            >
                              {completed ? (
                                <CheckCircle2 className="h-3.5 w-3.5 text-[#2563EB] shrink-0" />
                              ) : (
                                <Clock className="h-3.5 w-3.5 shrink-0" />
                              )}
                              <span>{stage}</span>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="pc-card overflow-hidden">
                <div className="border-b border-slate-100 bg-linear-to-r from-[#F8FAFC] to-[#EFF6FF]/60 p-6 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                  <div className="flex items-center gap-3">
                    <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#2563EB] text-white shadow-sm">
                      <ShieldCheck className="h-5 w-5" />
                    </span>
                    <div>
                      <div className="flex items-center gap-2">
                        <h2 className="text-lg font-bold text-[#172554]">PawDocs Vault</h2>
                        <span className="rounded-full bg-[#EFF6FF] px-2.5 py-0.5 text-[11px] font-semibold text-[#2563EB]">
                          {applications.reduce((sum, a) => sum + (a.documents?.length || 0), 0)} Files Synced
                        </span>
                      </div>
                      <p className="text-xs text-[#64748B]">
                        Drop PDFs or photos below—files attach automatically and sync straight to the shelter review team.
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setDocFilterAppId("ALL")}
                      className={`rounded-full px-3 py-1.5 text-xs font-semibold transition-all ${
                        docFilterAppId === "ALL"
                          ? "bg-[#172554] text-white shadow-2xs"
                          : "bg-white text-slate-600 border border-slate-200 hover:bg-slate-50"
                      }`}
                    >
                      All Applications
                    </button>
                    {applications.map((a) => (
                      <button
                        key={a.id}
                        type="button"
                        onClick={() => {
                          setDocFilterAppId(a.id);
                          setDocAppId(a.id);
                        }}
                        className={`rounded-full px-3 py-1.5 text-xs font-semibold transition-all ${
                          docFilterAppId === a.id
                            ? "bg-[#2563EB] text-white shadow-2xs"
                            : "bg-white text-slate-600 border border-slate-200 hover:bg-slate-50"
                        }`}
                      >
                        {a.id} • {a.petName}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="p-6 space-y-6">
                  {(() => {
                    const targetApp =
                      applications.find((a) => a.id === docAppId) || applications[0];
                    const requiredSlots = [
                      {
                        type: "Address & ID Proof",
                        hint: "Government ID or Utility Bill",
                      },
                      {
                        type: "Home Environment",
                        hint: "Balcony netting, yard, or living area photo",
                      },
                      {
                        type: "Vet Reference",
                        hint: "Previous clinic clearance or pet care record",
                      },
                    ];

                    return (
                      <div className="space-y-3">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="text-xs font-semibold uppercase tracking-wider text-[#64748B]">
                            Checklist for{" "}
                            <strong className="text-[#172554]">
                              {targetApp?.id} ({targetApp?.petName})
                            </strong>
                          </span>
                          {applications.length > 1 && (
                            <select
                              value={docAppId}
                              onChange={(e) => {
                                setDocAppId(e.target.value);
                                setDocFilterAppId(e.target.value);
                              }}
                              className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-semibold text-[#172554]"
                            >
                              {applications.map((a) => (
                                <option key={a.id} value={a.id}>
                                  Switch Pet: {a.id} — {a.petName}
                                </option>
                              ))}
                            </select>
                          )}
                        </div>

                        <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
                          {requiredSlots.map((slot) => {
                            const matchedDoc = (targetApp?.documents || []).find(
                              (d) => d.type === slot.type
                            );
                            return (
                              <div
                                key={slot.type}
                                className={`rounded-xl border p-4 flex items-center justify-between gap-3 transition-all ${
                                  matchedDoc
                                    ? "border-emerald-200 bg-emerald-50/40"
                                    : "border-slate-200 bg-[#F8FAFC] hover:border-blue-300"
                                }`}
                              >
                                <div className="min-w-0">
                                  <div className="flex items-center gap-1.5">
                                    {matchedDoc ? (
                                      <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
                                    ) : (
                                      <Clock className="h-4 w-4 text-amber-500 shrink-0" />
                                    )}
                                    <p className="truncate text-xs font-bold text-[#172554]">
                                      {slot.type}
                                    </p>
                                  </div>
                                  <p className="mt-1 truncate text-[11px] text-[#64748B]">
                                    {matchedDoc ? matchedDoc.name : slot.hint}
                                  </p>
                                </div>

                                <label className="cursor-pointer shrink-0 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-[11px] font-semibold text-[#2563EB] shadow-2xs hover:bg-[#EFF6FF]">
                                  {matchedDoc ? "Replace" : "+ Upload"}
                                  <input
                                    type="file"
                                    accept=".pdf,.jpg,.jpeg,.png,.doc,.docx"
                                    className="hidden"
                                    onChange={(e) => {
                                      const f = e.target.files?.[0];
                                      if (f) attachPawDocFile(f, slot.type, targetApp?.id);
                                      e.target.value = "";
                                    }}
                                  />
                                </label>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })()}

                  <label
                    onDragOver={(e) => {
                      e.preventDefault();
                      setIsDraggingDoc(true);
                    }}
                    onDragLeave={() => setIsDraggingDoc(false)}
                    onDrop={(e) => {
                      e.preventDefault();
                      setIsDraggingDoc(false);
                      const f = e.dataTransfer.files?.[0];
                      if (f) attachPawDocFile(f, docType, docAppId);
                    }}
                    className={`group flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed px-6 py-7 text-center transition-all ${
                      isDraggingDoc
                        ? "border-[#2563EB] bg-[#EFF6FF]"
                        : "border-slate-300 bg-[#F8FAFC]/80 hover:border-[#2563EB] hover:bg-[#EFF6FF]/40"
                    }`}
                  >
                    <div className="flex h-11 w-11 items-center justify-center rounded-full bg-white text-[#2563EB] shadow-xs border border-slate-200 group-hover:scale-105 transition-transform">
                      <Upload className="h-5 w-5" />
                    </div>
                    <p className="mt-3 text-sm font-semibold text-[#172554]">
                      Drag &amp; drop any document here, or{" "}
                      <span className="text-[#2563EB] underline">browse from device</span>
                    </p>
                    <div
                      onClick={(e) => e.stopPropagation()}
                      className="mt-2 flex flex-wrap items-center justify-center gap-2 text-xs text-[#64748B]"
                    >
                      <span>Category:</span>
                      <select
                        value={docType}
                        onChange={(e) => setDocType(e.target.value)}
                        className="rounded-md border border-slate-200 bg-white px-2 py-0.5 text-xs font-medium text-[#172554]"
                      >
                        <option value="Address &amp; ID Proof">Address &amp; ID Proof</option>
                        <option value="Home Environment">Home Environment</option>
                        <option value="Vet Reference">Vet Reference</option>
                      </select>
                      <span>• PDF, JPG, PNG up to 10MB</span>
                    </div>
                    <input
                      type="file"
                      accept=".pdf,.jpg,.jpeg,.png,.doc,.docx"
                      className="hidden"
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        if (f) attachPawDocFile(f, docType, docAppId);
                        e.target.value = "";
                      }}
                    />
                  </label>

                  <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
                    {applications
                      .filter((app) => docFilterAppId === "ALL" || app.id === docFilterAppId)
                      .flatMap((app) =>
                        (app.documents || []).map((doc, i) => {
                          const isImage = /\.(jpg|jpeg|png|webp)$/i.test(doc.name || "");
                          return (
                            <div
                              key={`${app.id}-${doc.name}-${i}`}
                              className="group flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-3.5 shadow-2xs transition-all hover:border-blue-300 hover:shadow-sm"
                            >
                              <div className="flex items-center gap-3 min-w-0">
                                <div
                                  className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${
                                    isImage
                                      ? "bg-indigo-50 text-indigo-600"
                                      : "bg-[#EFF6FF] text-[#2563EB]"
                                  }`}
                                >
                                  <FileText className="h-4 w-4" />
                                </div>
                                <div className="min-w-0">
                                  <p className="truncate text-xs font-bold text-[#172554]">
                                    {doc.name}
                                  </p>
                                  <p className="truncate text-[11px] text-[#64748B]">
                                    {app.petName} ({app.id}) • {doc.type}
                                  </p>
                                </div>
                              </div>

                              <div className="flex items-center gap-1.5 shrink-0">
                                <span
                                  className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold ${
                                    doc.verified
                                      ? "bg-emerald-50 text-emerald-700"
                                      : "bg-amber-50 text-amber-700"
                                  }`}
                                >
                                  {doc.verified ? "Verified" : "In Review"}
                                </span>
                                {!doc.verified && (
                                  <button
                                    type="button"
                                    onClick={() => handleRemovePawDoc(app.id, i)}
                                    title="Remove document"
                                    className="rounded-md px-1.5 py-0.5 text-xs text-slate-400 hover:bg-red-50 hover:text-red-600"
                                  >
                                    ×
                                  </button>
                                )}
                              </div>
                            </div>
                          );
                        })
                      )}
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === "my-pets" && (
            <div className="space-y-6">
              <div className="rounded-2xl border border-slate-200 bg-white p-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h1 className="text-2xl font-bold text-[#172554]">My Pets</h1>
                  <p className="text-sm text-[#64748B]">
                    Companions adopted under{" "}
                    <strong className="text-[#172554]">
                      {profileForm.fullName || user?.email || "your account"}
                    </strong>
                    .
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveTab("browse-pets")}
                  className="pc-btn-primary inline-flex items-center gap-1.5 px-4 py-2 text-xs self-start sm:self-auto"
                >
                  <Plus className="h-4 w-4" />
                  <span>Browse Pets to Adopt</span>
                </button>
              </div>

              {adoptedPets.length === 0 ? (
                <EmptyState
                  title="No adopted pets yet"
                  description="Once a shelter approves your adoption application or issues an adoption certificate for your account, your adopted pets will appear here."
                  actionLabel="Browse Shelter Pets"
                  onAction={() => setActiveTab("browse-pets")}
                />
              ) : (
                <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                  {adoptedPets.map((pet, idx) => (
                    <div
                      key={pet.id || `${pet.name}-${idx}`}
                      className="pc-card overflow-hidden flex flex-col justify-between"
                    >
                      <div>
                        <div className="h-52 w-full bg-slate-100 flex items-center justify-center p-2">
                          <img
                            src={resolvePetPhoto(pet, idx)}
                            alt={pet.name}
                            className="h-full w-full object-contain rounded-lg"
                          />
                        </div>
                        <div className="p-5 space-y-3">
                          <div className="flex items-center justify-between">
                            <div>
                              <h3 className="text-lg font-bold text-[#172554]">
                                {pet.name}
                              </h3>
                              {pet.nickname && (
                                <p className="text-xs text-[#2563EB]">
                                  Nickname: &ldquo;{pet.nickname}&rdquo;
                                </p>
                              )}
                            </div>
                            <StatusBadge status={pet.status || "ADOPTED"} />
                          </div>
                          <p className="text-xs text-[#64748B]">
                            {pet.species || "Pet"} • {pet.breed || "Mixed"} • {pet.age ?? 2} yrs
                          </p>
                          <div className="rounded-xl bg-[#F4F7FC] p-3 text-xs space-y-1 text-slate-700">
                            <p>
                              <strong className="text-[#172554]">Vaccines:</strong>{" "}
                              {pet.vaccinationNotes}
                            </p>
                            {pet.careNotes && (
                              <p>
                                <strong className="text-[#172554]">Care Note:</strong>{" "}
                                {pet.careNotes}
                              </p>
                            )}
                          </div>
                        </div>
                      </div>
                      <div className="border-t border-slate-100 bg-slate-50/70 px-5 py-3">
                        <button
                          type="button"
                          onClick={() => {
                            setEditingPet(pet);
                            setEditPetNotes({
                              nickname: pet.nickname || "",
                              careNotes: pet.careNotes || "",
                            });
                          }}
                          className="rounded-lg border border-slate-300 bg-white px-3.5 py-1.5 text-xs font-semibold text-[#172554] hover:bg-slate-50"
                        >
                          Edit Care Info
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === "wellness" && (
            <div className="space-y-6">
              <div>
                <h1 className="text-2xl font-bold text-[#172554]">Pet Wellness Tracker</h1>
                <p className="text-sm text-[#64748B]">
                  Record pet weight, monitor growth charts, and track daily care and observations.
                </p>
              </div>

              <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
                <form onSubmit={handleAddWeightLog} className="pc-card p-5 space-y-3.5">
                  <h2 className="text-base font-semibold text-[#172554]">Log Wellness &amp; Weight</h2>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">Pet Name *</label>
                    <input
                      type="text"
                      required
                      value={newWeight.petName}
                      onChange={(e) => setNewWeight({ ...newWeight, petName: e.target.value })}
                      className="pc-input"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1">Weight (kg) *</label>
                      <input
                        type="number"
                        step="0.1"
                        required
                        value={newWeight.weightKg}
                        onChange={(e) => setNewWeight({ ...newWeight, weightKg: e.target.value })}
                        placeholder="26.5"
                        className="pc-input"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1">Date</label>
                      <input
                        type="date"
                        value={newWeight.date}
                        onChange={(e) => setNewWeight({ ...newWeight, date: e.target.value })}
                        className="pc-input"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">Daily Care Activity</label>
                    <input
                      type="text"
                      value={newWeight.dailyCare}
                      onChange={(e) => setNewWeight({ ...newWeight, dailyCare: e.target.value })}
                      placeholder="Morning walk, puzzle feeder"
                      className="pc-input"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">Health Observations</label>
                    <textarea
                      rows={2}
                      value={newWeight.observation}
                      onChange={(e) => setNewWeight({ ...newWeight, observation: e.target.value })}
                      className="pc-input"
                    />
                  </div>
                  <button type="submit" className="pc-btn-primary w-full py-2 text-sm">
                    Save Wellness Log
                  </button>
                </form>

                <div className="lg:col-span-2 pc-card p-5 space-y-4">
                  <h2 className="text-base font-semibold text-[#172554]">Weight Progress Chart</h2>
                  <div className="h-64 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={weightLogs}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                        <XAxis dataKey="date" tick={{ fontSize: 12 }} />
                        <YAxis tick={{ fontSize: 12 }} unit=" kg" />
                        <Tooltip />
                        <Line type="monotone" dataKey="weightKg" stroke="#2563EB" strokeWidth={2.5} dot={{ r: 4 }} />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </div>

              <DataTable
                searchPlaceholder="Search wellness history..."
                data={weightLogs}
                columns={[
                  { key: "date", header: "Date" },
                  { key: "petName", header: "Pet" },
                  { key: "weightKg", header: "Weight", render: (r) => `${r.weightKg} kg` },
                  { key: "dailyCare", header: "Daily Care" },
                  { key: "observation", header: "Observations" },
                ]}
              />
            </div>
          )}

          {activeTab === "vet-appointments" && (
            <div className="space-y-6">
              <div>
                <h1 className="text-2xl font-bold text-[#172554]">Veterinary Appointment Booking</h1>
                <p className="text-sm text-[#64748B]">
                  Browse available veterinarians and slots, book visits, or reschedule/cancel existing appointments.
                </p>
              </div>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                {VET_DIRECTORY.map((vet) => (
                  <div key={vet.id} className="pc-card p-4 space-y-2">
                    <h3 className="font-bold text-[#172554]">{vet.name}</h3>
                    <p className="text-xs text-[#2563EB] font-medium">{vet.specialization}</p>
                    <p className="text-xs text-[#64748B]">{vet.clinic}</p>
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {vet.slots.map((slot) => (
                        <button
                          key={slot}
                          type="button"
                          onClick={() =>
                            setBookingForm((prev) => ({
                              ...prev,
                              vetName: vet.name,
                              clinic: vet.clinic,
                              slot,
                            }))
                          }
                          className="rounded-md bg-[#EFF6FF] px-2 py-1 text-[11px] font-medium text-[#172554] hover:bg-blue-100"
                        >
                          {slot}
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
                <form onSubmit={handleBookAppointment} className="pc-card p-5 space-y-3.5">
                  <h2 className="text-base font-semibold text-[#172554]">Schedule Visit</h2>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">Pet Name *</label>
                    <input
                      type="text"
                      required
                      value={bookingForm.petName}
                      onChange={(e) => setBookingForm({ ...bookingForm, petName: e.target.value })}
                      className="pc-input"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">Veterinarian *</label>
                    <input
                      type="text"
                      required
                      list="pawconnect-vet-names"
                      value={bookingForm.vetName}
                      onChange={(e) => {
                        const val = e.target.value;
                        const chosen = VET_DIRECTORY.find(
                          (v) => v.name.toLowerCase() === val.trim().toLowerCase()
                        );
                        setBookingForm((prev) => ({
                          ...prev,
                          vetName: val,
                          clinic: chosen?.clinic || prev.clinic,
                          slot: chosen?.slots?.[0] || prev.slot,
                        }));
                      }}
                      placeholder="Type doctor name (e.g., Dr. Vasan)"
                      className="pc-input"
                    />
                    <datalist id="pawconnect-vet-names">
                      {VET_DIRECTORY.map((v) => (
                        <option key={v.id} value={v.name}>
                          {v.clinic}
                        </option>
                      ))}
                    </datalist>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1">Date *</label>
                      <input
                        type="date"
                        required
                        value={bookingForm.date}
                        onChange={(e) => setBookingForm({ ...bookingForm, date: e.target.value })}
                        className="pc-input"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1">Time Slot</label>
                      <input
                        type="text"
                        value={bookingForm.slot}
                        onChange={(e) => setBookingForm({ ...bookingForm, slot: e.target.value })}
                        className="pc-input"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">Reason</label>
                    <input
                      type="text"
                      value={bookingForm.reason}
                      onChange={(e) => setBookingForm({ ...bookingForm, reason: e.target.value })}
                      className="pc-input"
                    />
                  </div>
                  <button type="submit" className="pc-btn-primary w-full py-2 text-sm">
                    Book Appointment
                  </button>
                </form>

                <div className="lg:col-span-2">
                  <DataTable
                    searchPlaceholder="Search appointments..."
                    data={appointments}
                    columns={[
                      { key: "petName", header: "Pet" },
                      { key: "vetName", header: "Veterinarian" },
                      { key: "schedule", header: "Date & Slot", render: (r) => `${r.date} • ${r.slot}` },
                      { key: "status", header: "Status", render: (r) => <StatusBadge status={r.status} /> },
                      {
                        key: "actions",
                        header: "Manage",
                        render: (r) =>
                          r.status !== "CANCELLED" ? (
                            <div className="flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => {
                                  setReschedulingApt(r);
                                  setRescheduleData({ date: r.date, slot: r.slot });
                                }}
                                className="text-xs font-medium text-[#2563EB] hover:underline"
                              >
                                Reschedule
                              </button>
                              <button
                                type="button"
                                onClick={() => handleCancelAppointment(r.id)}
                                className="text-xs font-medium text-[#EF4444] hover:underline"
                              >
                                Cancel
                              </button>
                            </div>
                          ) : (
                            <span className="text-xs text-slate-400">Cancelled</span>
                          ),
                      },
                    ]}
                  />
                </div>
              </div>
            </div>
          )}

          {activeTab === "health-records" && (
            <div className="space-y-6">
              <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-1">
                <div className="inline-flex items-center gap-1.5 rounded-full bg-[#EFF6FF] px-3 py-1 text-xs font-semibold text-[#2563EB]">
                  <ShieldCheck className="h-3.5 w-3.5" />
                  <span>Verified Pet Health Vault</span>
                </div>
                <h1 className="text-2xl font-bold text-[#172554]">Digital Pet Health Vault</h1>
                <p className="text-sm text-[#64748B]">
                  Medical history, prescriptions, vaccination records, and health certificates with downloadable summaries.
                </p>
              </div>

              <form onSubmit={handleAddVaultRecord} className="pc-card p-5 grid grid-cols-1 gap-4 md:grid-cols-12 items-end">
                <div className="md:col-span-2">
                  <label className="block text-xs font-medium text-slate-700 mb-1">Pet Name *</label>
                  <input
                    type="text"
                    required
                    value={vaultForm.petName}
                    onChange={(e) => setVaultForm({ ...vaultForm, petName: e.target.value })}
                    className="pc-input"
                  />
                </div>
                <div className="md:col-span-2">
                  <label className="block text-xs font-medium text-slate-700 mb-1">Record Type</label>
                  <select
                    value={vaultForm.recordType}
                    onChange={(e) => setVaultForm({ ...vaultForm, recordType: e.target.value })}
                    className="pc-input"
                  >
                    <option value="VACCINATION">Vaccination</option>
                    <option value="PRESCRIPTION">Prescription</option>
                    <option value="MEDICAL_HISTORY">Medical History</option>
                  </select>
                </div>
                <div className="md:col-span-3">
                  <label className="block text-xs font-medium text-slate-700 mb-1">Title / Vaccine / Rx *</label>
                  <input
                    type="text"
                    required
                    value={vaultForm.title}
                    onChange={(e) => setVaultForm({ ...vaultForm, title: e.target.value })}
                    placeholder="e.g., Anti-Rabies Booster"
                    className="pc-input"
                  />
                </div>
                <div className="md:col-span-3">
                  <label className="block text-xs font-medium text-slate-700 mb-1">Clinical / Vet Notes</label>
                  <input
                    type="text"
                    value={vaultForm.details}
                    onChange={(e) => setVaultForm({ ...vaultForm, details: e.target.value })}
                    placeholder="Vet name, dosage, next due date"
                    className="pc-input"
                  />
                </div>
                <div className="md:col-span-2">
                  <button type="submit" className="pc-btn-primary w-full py-2 text-xs">
                    Add to Vault
                  </button>
                </div>
              </form>

              <div className="pc-card p-5 space-y-4">
                <div className="relative max-w-sm">
                  <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={vaultSearch}
                    onChange={(e) => setVaultSearch(e.target.value)}
                    placeholder="Search health records..."
                    className="pc-input pl-9"
                  />
                </div>

                <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                  {vaultCombinedRows.map((item) => {
                    const Icon =
                      item.recordType === "VACCINATION"
                        ? Syringe
                        : item.recordType === "PRESCRIPTION"
                        ? Pill
                        : ClipboardList;

                    return (
                      <div
                        key={item.id}
                        className="rounded-xl border border-slate-200 bg-[#F4F7FC]/70 p-4 flex flex-col justify-between space-y-3"
                      >
                        <div className="space-y-2">
                          <div className="flex items-center justify-between gap-2">
                            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#EFF6FF] px-2.5 py-0.5 text-[11px] font-semibold text-[#2563EB]">
                              <Icon className="h-3 w-3" />
                              {String(item.recordType || "RECORD").replace("_", " ")}
                            </span>
                            <span className="text-[11px] font-bold text-slate-500">
                              {item.id}
                            </span>
                          </div>
                          <h3 className="text-sm font-bold text-[#172554]">
                            {item.title}
                          </h3>
                          <p className="text-xs font-medium text-slate-700">
                            Pet: <strong>{item.petName}</strong>
                          </p>
                          <p className="text-xs text-[#64748B] leading-relaxed">
                            {item.details}
                          </p>
                        </div>

                        <div className="pt-3 border-t border-slate-200/80 flex items-center justify-between text-xs">
                          <span className="inline-flex items-center gap-1 text-[#64748B]">
                            <Calendar className="h-3.5 w-3.5" />
                            {item.date}
                          </span>
                          <button
                            type="button"
                            onClick={() => handleDownloadVaultRecord(item)}
                            className="inline-flex items-center gap-1 font-semibold text-[#2563EB] hover:underline"
                          >
                            <Download className="h-3.5 w-3.5" />
                            <span>Summary</span>
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {activeTab === "nutrition" && (
            <div className="space-y-6">
              <div>
                <h1 className="text-2xl font-bold text-[#172554]">Nutrition &amp; Care Planner (PawAlert)</h1>
                <p className="text-sm text-[#64748B]">
                  Configure daily meal schedules, dietary preferences, grooming routines, and healthcare reminders.
                </p>
              </div>

              <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
                <form onSubmit={handleAddCarePlan} className="pc-card p-5 space-y-3.5">
                  <h2 className="text-base font-semibold text-[#172554]">Add Care Routine</h2>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">Pet Name *</label>
                    <input
                      type="text"
                      required
                      value={careForm.petName}
                      onChange={(e) => setCareForm({ ...careForm, petName: e.target.value })}
                      className="pc-input"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">Meal Schedule</label>
                    <input
                      type="text"
                      value={careForm.mealSchedule}
                      onChange={(e) => setCareForm({ ...careForm, mealSchedule: e.target.value })}
                      className="pc-input"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">Food Preferences &amp; Diet</label>
                    <input
                      type="text"
                      value={careForm.foodPreference}
                      onChange={(e) => setCareForm({ ...careForm, foodPreference: e.target.value })}
                      placeholder="Grain-free kibble, boiled chicken"
                      className="pc-input"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">Grooming Routine</label>
                    <input
                      type="text"
                      value={careForm.groomingRoutine}
                      onChange={(e) => setCareForm({ ...careForm, groomingRoutine: e.target.value })}
                      className="pc-input"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">PawAlert Reminder</label>
                    <input
                      type="text"
                      value={careForm.reminderNote}
                      onChange={(e) => setCareForm({ ...careForm, reminderNote: e.target.value })}
                      placeholder="Monthly deworming / ear drops"
                      className="pc-input"
                    />
                  </div>
                  <button type="submit" className="pc-btn-primary w-full py-2 text-sm">
                    Save Care Plan
                  </button>
                </form>

                <div className="lg:col-span-2 space-y-3">
                  {carePlans.map((plan) => (
                    <div
                      key={plan.id}
                      className="pc-card p-4 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <h3 className="font-bold text-[#172554]">{plan.petName}</h3>
                          <span className="rounded-full bg-[#EFF6FF] px-2.5 py-0.5 text-xs font-medium text-[#2563EB]">
                            {plan.mealSchedule}
                          </span>
                        </div>
                        {plan.foodPreference && (
                          <p className="text-xs text-slate-700">
                            <strong>Diet:</strong> {plan.foodPreference}
                          </p>
                        )}
                        <p className="text-xs text-[#64748B]">
                          <strong>Grooming:</strong> {plan.groomingRoutine}
                        </p>
                        {plan.reminderNote && (
                          <p className="text-xs text-amber-700 font-medium">
                            PawAlert: {plan.reminderNote}
                          </p>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          setCarePlans((prev) =>
                            prev.map((c) => (c.id === plan.id ? { ...c, completed: !c.completed } : c))
                          )
                        }
                        className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${
                          plan.completed
                            ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                            : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                        }`}
                      >
                        {plan.completed ? "Completed" : "Mark Done"}
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {activeTab === "certificates" && (
            <div className="space-y-6">
              <div>
                <h1 className="text-2xl font-bold text-[#172554]">Certificates (PawCert)</h1>
                <p className="text-sm text-[#64748B]">
                  Click any certificate card to open the full certificate and download or print a copy.
                </p>
              </div>
              {allCertificates.length === 0 ? (
                <div className="pc-card p-6 space-y-2">
                  <span className="inline-block rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
                    PawCert Ready
                  </span>
                  <h2 className="text-base font-bold text-[#172554]">
                    Preventive Wellness &amp; Vaccination Record Active
                  </h2>
                  <p className="text-xs text-[#64748B]">
                    Official shelter &amp; clinic certificates issued for your pets will appear here once finalized.
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  {allCertificates.map((cert) => (
                    <div
                      key={cert.id}
                      role="button"
                      tabIndex={0}
                      onClick={() => setSelectedCert(cert)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === " ") {
                          e.preventDefault();
                          setSelectedCert(cert);
                        }
                      }}
                      className="pc-card p-5 space-y-2.5 cursor-pointer transition-all hover:border-[#2563EB] hover:shadow-md"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700">
                          {String(cert.type || "CERTIFICATE").replace("_", " ")}
                        </span>
                        <span className="text-xs font-bold text-[#2563EB]">
                          {cert.certificateNumber || cert.id}
                        </span>
                      </div>
                      <h3 className="font-bold text-[#172554]">{cert.title || "PawCert"}</h3>
                      <p className="text-xs text-slate-700">
                        Pet: <strong>{cert.petName || "Companion"}</strong> • Issued by {cert.issuedBy}
                      </p>
                      <p className="text-xs text-[#64748B]">
                        Issued on {cert.issuedDate} — {cert.notes}
                      </p>
                      <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs">
                        <span className="inline-flex items-center gap-1 font-semibold text-[#2563EB]">
                          <Eye className="h-3.5 w-3.5" />
                          <span>Click to Open Certificate</span>
                        </span>
                        <button
                          type="button"
                          onClick={(e) => handleDownloadCertificate(cert, e)}
                          className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 font-semibold text-[#172554] hover:bg-[#EFF6FF] hover:text-[#2563EB]"
                        >
                          <Download className="h-3.5 w-3.5" />
                          <span>Download</span>
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === "notifications" && (
            <div className="space-y-6">
              <div>
                <h1 className="text-2xl font-bold text-[#172554]">Notifications</h1>
                <p className="text-sm text-[#64748B]">
                  Application updates, shelter approvals, PawCert &amp; health certificate alerts, appointment confirmations, and PawAlert reminders.
                </p>
              </div>
              <div className="space-y-3">
                {notifications.map((n) => (
                  <div
                    key={n.id}
                    className={`pc-card p-4 flex items-start justify-between gap-3 ${
                      !n.read ? "border-blue-300 bg-[#EFF6FF]/40" : ""
                    }`}
                  >
                    <div>
                      <p className="text-sm font-semibold text-[#172554]">{n.title}</p>
                      <p className="text-xs text-[#64748B] mt-0.5">{n.detail}</p>
                    </div>
                    {!n.read && (
                      <span className="rounded-full bg-[#2563EB] px-2.5 py-0.5 text-[10px] font-semibold text-white shrink-0">
                        New
                      </span>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === "profile" && (
            <div className="max-w-xl space-y-6">
              <div>
                <h1 className="text-2xl font-bold text-[#172554]">Adopter Profile</h1>
                <p className="text-sm text-[#64748B]">
                  Manage your contact details and household address for shelter reviews.
                </p>
              </div>
              <form onSubmit={handleSaveProfile} className="pc-card p-6 space-y-4">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Full Name</label>
                  <input
                    type="text"
                    value={profileForm.fullName}
                    onChange={(e) => setProfileForm({ ...profileForm, fullName: e.target.value })}
                    className="pc-input"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Phone Number</label>
                  <input
                    type="text"
                    value={profileForm.phone}
                    onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value })}
                    className="pc-input"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Residential Address</label>
                  <textarea
                    rows={3}
                    value={profileForm.address}
                    onChange={(e) => setProfileForm({ ...profileForm, address: e.target.value })}
                    className="pc-input"
                  />
                </div>
                <button type="submit" className="pc-btn-primary px-5 py-2 text-sm">
                  Save Profile
                </button>
              </form>
            </div>
          )}
        </>
      )}

      {/* Certificate Preview & Download Modal */}
      <Modal
        isOpen={Boolean(selectedCert)}
        onClose={() => setSelectedCert(null)}
        title={selectedCert?.title || "PawCert Certificate"}
        subtitle={
          selectedCert
            ? `${selectedCert.certificateNumber || selectedCert.id} • Pet: ${selectedCert.petName}`
            : ""
        }
      >
        {selectedCert && (
          <div className="w-full max-w-2xl mx-auto space-y-4">
            <div className="flex flex-wrap justify-end gap-2">
              <button
                type="button"
                onClick={(e) => handleDownloadCertificate(selectedCert, e)}
                className="pc-btn-primary inline-flex items-center gap-1.5 px-3.5 py-2 text-xs"
              >
                <Download className="h-3.5 w-3.5" />
                <span>Download Certificate</span>
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#172554] px-3.5 py-2 text-xs font-semibold text-white hover:bg-slate-800"
              >
                <Printer className="h-3.5 w-3.5" />
                <span>Print / Save PDF</span>
              </button>
            </div>

            <PawCertificateCard
              certificate={{
                ...selectedCert,
                certificateNumber: selectedCert.certificateNumber || selectedCert.id,
                adopterName: selectedCert.adopterName || profileForm.fullName || "Anurag",
                shelterName: selectedCert.issuedBy || selectedCert.shelterName || "PawConnect",
                certificateLabel:
                  selectedCert.type === "VET_HEALTH_CERTIFICATE"
                    ? "Official Veterinary Health & Fitness Certificate"
                    : "PawCert Official Adoption Certificate",
              }}
            />
          </div>
        )}
      </Modal>

      {/* Pet Details Modal */}
      <Modal
        isOpen={Boolean(selectedPet)}
        onClose={() => setSelectedPet(null)}
        title={selectedPet?.name || "Companion Profile"}
        subtitle={`${selectedPet?.species || "Pet"} • ${selectedPet?.breed || "Mixed Breed"}`}
      >
        {selectedPet && (
          <div className="space-y-4 text-sm">
            <div className="space-y-2">
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => setModalFullView((v) => !v)}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-semibold text-[#172554]"
                >
                  {modalFullView ? (
                    <>
                      <Crop className="h-3.5 w-3.5 text-[#2563EB]" />
                      <span>Switch to Cropped</span>
                    </>
                  ) : (
                    <>
                      <Maximize2 className="h-3.5 w-3.5 text-[#2563EB]" />
                      <span>Switch to Full Face</span>
                    </>
                  )}
                </button>
              </div>
              <div
                className={`h-60 w-full overflow-hidden rounded-xl bg-slate-100 ${
                  modalFullView ? "flex items-center justify-center p-2" : ""
                }`}
              >
                <img
                  src={resolvePetPhoto(selectedPet)}
                  alt={selectedPet.name}
                  className={
                    modalFullView
                      ? "h-full w-full object-contain rounded-lg"
                      : "h-full w-full object-cover object-top"
                  }
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 rounded-xl bg-[#F4F7FC] p-4">
              <div>
                <span className="text-xs text-[#64748B]">Age</span>
                <p className="font-semibold text-[#172554]">{selectedPet.age ?? 2} yrs</p>
              </div>
              <div>
                <span className="text-xs text-[#64748B]">Gender</span>
                <p className="font-semibold text-[#172554]">{selectedPet.gender || "—"}</p>
              </div>
              <div>
                <span className="text-xs text-[#64748B]">Location</span>
                <p className="font-semibold text-[#172554]">{selectedPet.location || "Chennai"}</p>
              </div>
              <div>
                <span className="text-xs text-[#64748B]">Availability</span>
                <div className="mt-0.5">
                  <StatusBadge status={selectedPet.status || selectedPet.adoptionStatus || "AVAILABLE"} />
                </div>
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 p-3.5 text-xs space-y-1">
              <p>
                <strong className="text-[#172554]">Vaccinations:</strong> {selectedPet.vaccinationNotes}
              </p>
              <p>
                <strong className="text-[#172554]">Health Notes:</strong> {selectedPet.healthNotes}
              </p>
            </div>

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setSelectedPet(null)}
                className="rounded-lg border border-slate-300 px-4 py-2 text-xs font-medium"
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => {
                  const pet = selectedPet;
                  setSelectedPet(null);
                  setApplyPet(pet);
                }}
                className="pc-btn-primary px-4 py-2 text-xs"
              >
                Apply to Adopt
              </button>
            </div>
          </div>
        )}
      </Modal>

      {/* Apply Adoption Modal */}
      <Modal
        isOpen={Boolean(applyPet)}
        onClose={() => setApplyPet(null)}
        title={`Adopt ${applyPet?.name || "Companion"}`}
        subtitle={`${applyPet?.breed || ""} • ${applyPet?.shelterName || "City Paw Shelter"}`}
      >
        <form onSubmit={handleApplyAdoption} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Select Companion</label>
            <select
              value={applyPet?.name || ""}
              onChange={(e) => {
                const chosen = pets.find((p) => p.name === e.target.value);
                if (chosen) setApplyPet(chosen);
              }}
              className="pc-input"
            >
              {pets.map((p) => (
                <option key={p.id || p.name} value={p.name}>
                  {p.name} ({p.breed} • {p.species})
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Living Space &amp; Pet Safety</label>
            <input
              type="text"
              value={applyHousing}
              onChange={(e) => setApplyHousing(e.target.value)}
              className="pc-input"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Home &amp; Caregiving Notes</label>
            <textarea
              rows={3}
              value={applyNotes}
              onChange={(e) => setApplyNotes(e.target.value)}
              placeholder="Tell the shelter about your home setup, daily routine, and experience..."
              className="pc-input"
            />
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setApplyPet(null)}
              className="rounded-lg border border-slate-300 px-4 py-2 text-xs font-medium"
            >
              Cancel
            </button>
            <button type="submit" disabled={submittingApp} className="pc-btn-primary px-4 py-2 text-xs">
              {submittingApp ? "Submitting..." : "Submit Application"}
            </button>
          </div>
        </form>
      </Modal>

      {/* View Application Summary Modal */}
      <Modal
        isOpen={Boolean(viewingApp)}
        onClose={() => setViewingApp(null)}
        title={viewingApp ? `${viewingApp.id} — ${viewingApp.petName}` : "Application Details"}
        subtitle={
          viewingApp
            ? `${viewingApp.shelterName || "City Paw Shelter"} • Submitted ${viewingApp.submittedDate || "2026-12-10"}`
            : ""
        }
      >
        {viewingApp && (
          <div className="space-y-4 text-xs">
            <div className="flex items-center gap-3 rounded-xl bg-[#F4F7FC] p-3.5">
              <img
                src={viewingApp.photoUrl || BREED_PHOTOS["GOLDEN RETRIEVER"]}
                alt={viewingApp.petName}
                className="h-14 w-14 rounded-lg object-cover"
              />
              <div>
                <p className="font-bold text-sm text-[#172554]">{viewingApp.petName}</p>
                <p className="text-[#64748B]">
                  {viewingApp.breed} • Status: <strong>{viewingApp.status}</strong>
                </p>
              </div>
            </div>
            <div className="rounded-xl border border-slate-200 p-4 space-y-1.5">
              <p>
                <strong className="text-[#172554]">Housing Type:</strong> {viewingApp.housingType || "Apartment / Home"}
              </p>
              <p>
                <strong className="text-[#172554]">Application Notes:</strong> {viewingApp.notes || "—"}
              </p>
            </div>
            <div className="flex justify-end">
              <button type="button" onClick={() => setViewingApp(null)} className="pc-btn-primary px-4 py-2 text-xs">
                Close
              </button>
            </div>
          </div>
        )}
      </Modal>

      {/* Edit Application Modal */}
      <Modal
        isOpen={Boolean(editingApp)}
        onClose={() => setEditingApp(null)}
        title={`Edit Application ${editingApp?.id || ""}`}
      >
        <form onSubmit={handleSaveEditedApplication} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Updated Notes</label>
            <textarea
              rows={3}
              value={editAppNotes}
              onChange={(e) => setEditAppNotes(e.target.value)}
              className="pc-input"
            />
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setEditingApp(null)} className="rounded-lg border border-slate-300 px-4 py-2 text-xs font-medium">
              Cancel
            </button>
            <button type="submit" className="pc-btn-primary px-4 py-2 text-xs">
              Save Changes
            </button>
          </div>
        </form>
      </Modal>

      {/* Edit Pet Care Modal */}
      <Modal
        isOpen={Boolean(editingPet)}
        onClose={() => setEditingPet(null)}
        title={`Edit Care Notes — ${editingPet?.name || ""}`}
      >
        <form onSubmit={handleSavePetCareDetails} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Nickname</label>
            <input
              type="text"
              value={editPetNotes.nickname}
              onChange={(e) => setEditPetNotes({ ...editPetNotes, nickname: e.target.value })}
              className="pc-input"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Care &amp; Health Notes</label>
            <textarea
              rows={3}
              value={editPetNotes.careNotes}
              onChange={(e) => setEditPetNotes({ ...editPetNotes, careNotes: e.target.value })}
              className="pc-input"
            />
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setEditingPet(null)} className="rounded-lg border border-slate-300 px-4 py-2 text-xs font-medium">
              Cancel
            </button>
            <button type="submit" className="pc-btn-primary px-4 py-2 text-xs">
              Save
            </button>
          </div>
        </form>
      </Modal>

      {/* Reschedule Appointment Modal */}
      <Modal
        isOpen={Boolean(reschedulingApt)}
        onClose={() => setReschedulingApt(null)}
        title={`Reschedule Appointment — ${reschedulingApt?.petName || ""}`}
      >
        <form onSubmit={handleRescheduleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">New Date *</label>
            <input
              type="date"
              required
              value={rescheduleData.date}
              onChange={(e) => setRescheduleData({ ...rescheduleData, date: e.target.value })}
              className="pc-input"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">New Time Slot</label>
            <input
              type="text"
              value={rescheduleData.slot}
              onChange={(e) => setRescheduleData({ ...rescheduleData, slot: e.target.value })}
              className="pc-input"
            />
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setReschedulingApt(null)} className="rounded-lg border border-slate-300 px-4 py-2 text-xs font-medium">
              Cancel
            </button>
            <button type="submit" className="pc-btn-primary px-4 py-2 text-xs">
              Confirm Reschedule
            </button>
          </div>
        </form>
      </Modal>
    </DashboardLayout>
  );
}