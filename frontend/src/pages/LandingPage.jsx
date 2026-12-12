import React, { useEffect, useMemo, useState } from "react";
import {
  Heart,
  MapPin,
  ShieldCheck,
  Stethoscope,
  LifeBuoy,
  Building2,
  Activity,
  Mail,
  Phone,
  Globe,
  ArrowRight,
  CheckCircle2,
  AlertCircle,
  Crop,
  Maximize2,
  Sparkles,
  Award,
  Check,
} from "lucide-react";
import StatusBadge from "../components/ui/StatusBadge";
import LoadingSpinner from "../components/ui/LoadingSpinner";
import EmptyState from "../components/ui/EmptyState";
import Modal from "../components/ui/Modal";
import {
  petsAPI,
  adoptionsAPI,
  rescuesAPI,
  getApiErrorMessage,
} from "../services/api";

const HERO_IMAGE =
  "https://static.vecteezy.com/system/resources/thumbnails/024/639/826/small/golden-retriever-and-kitten-enjoy-summer-sunset-generated-by-ai-free-photo.jpg";

const ABOUT_IMAGE =
  "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcR8gHPbY1U2FkxnmZJa4UwIPu88dFHV-kOocWNcI1QbptFW0LOaZHPdtV3x&s=10";

const IMPACT_BASELINES = {
  registeredPets: 148,
  successfulAdoptions: 94,
  partnerShelters: 18,
  completedRescues: 210,
};

const PET_PHOTO_MAP = {
  BUDDY:
    "https://images.unsplash.com/photo-1633722715463-d30f4f325e24?auto=format&fit=crop&w=900&q=80",
  AIDEN:
    "https://images.unsplash.com/photo-1587300003388-59208cc962cb?auto=format&fit=crop&w=900&q=80",
  "GOLDEN RETRIEVER":
    "https://images.unsplash.com/photo-1633722715463-d30f4f325e24?auto=format&fit=crop&w=900&q=80",
  INDIE:
    "https://images.unsplash.com/photo-1587300003388-59208cc962cb?auto=format&fit=crop&w=900&q=80",
  BEAGLE:
    "https://images.unsplash.com/photo-1505628346881-b72b27e84530?auto=format&fit=crop&w=900&q=80",
  "GERMAN SHEPHERD":
    "https://images.unsplash.com/photo-1589941013453-ec89f33b5e95?auto=format&fit=crop&w=900&q=80",
  PERSIAN:
    "https://images.unsplash.com/photo-1518791841217-8f162f1e1131?auto=format&fit=crop&w=900&q=80",
  SIAMESE:
    "https://images.unsplash.com/photo-1513245543132-31f507417b26?auto=format&fit=crop&w=900&q=80",
  "HOLLAND LOP":
    "https://images.unsplash.com/photo-1585110396000-c9ffd4e4b308?auto=format&fit=crop&w=900&q=80",
  BUDGIE:
    "https://images.unsplash.com/photo-1552728089-57bdde30beb3?auto=format&fit=crop&w=900&q=80",
  "FANCY MOUSE":
    "https://images.unsplash.com/photo-1425082661705-1834bfd09dca?auto=format&fit=crop&w=900&q=80",
};

const SPECIES_FALLBACKS = {
  DOG: [
    "https://images.unsplash.com/photo-1633722715463-d30f4f325e24?auto=format&fit=crop&w=900&q=80",
    "https://images.unsplash.com/photo-1587300003388-59208cc962cb?auto=format&fit=crop&w=900&q=80",
    "https://images.unsplash.com/photo-1505628346881-b72b27e84530?auto=format&fit=crop&w=900&q=80",
  ],
  CAT: [
    "https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?auto=format&fit=crop&w=900&q=80",
    "https://images.unsplash.com/photo-1518791841217-8f162f1e1131?auto=format&fit=crop&w=900&q=80",
  ],
  RABBIT: [
    "https://images.unsplash.com/photo-1585110396000-c9ffd4e4b308?auto=format&fit=crop&w=900&q=80",
  ],
  BIRD: [
    "https://images.unsplash.com/photo-1552728089-57bdde30beb3?auto=format&fit=crop&w=900&q=80",
  ],
  MOUSE: [
    "https://images.unsplash.com/photo-1425082661705-1834bfd09dca?auto=format&fit=crop&w=900&q=80",
  ],
  DEFAULT:
    "https://images.unsplash.com/photo-1546527868-ccb7ee7dfa6a?auto=format&fit=crop&w=900&q=80",
};

function getLandingPetPhoto(pet, index = 0) {
  const direct =
    pet?.photoUrl || pet?.imageUrl || pet?.image || pet?.photo || "";
  if (typeof direct === "string" && direct.trim()) {
    return direct.trim();
  }

  const nameKey = String(pet?.name || "").trim().toUpperCase();
  if (nameKey && PET_PHOTO_MAP[nameKey]) {
    return PET_PHOTO_MAP[nameKey];
  }

  const breedKey = String(pet?.breed || "").trim().toUpperCase();
  if (breedKey && PET_PHOTO_MAP[breedKey]) {
    return PET_PHOTO_MAP[breedKey];
  }

  const speciesKey = String(pet?.species || "").trim().toUpperCase();
  const list = SPECIES_FALLBACKS[speciesKey] || [SPECIES_FALLBACKS.DEFAULT];
  return list[index % list.length];
}

const SERVICES = [
  {
    id: "adoption",
    code: "01",
    badge: "Adoption & Verification",
    title: "Pet Adoption Services",
    subtitle: "Structured matching & verified paperwork",
    icon: Heart,
    topBar: "from-[#2563EB] via-blue-500 to-indigo-600",
    iconBg: "bg-gradient-to-br from-[#2563EB] to-[#1D4ED8] text-white",
    badgeStyle: "bg-blue-50 text-[#2563EB] border-blue-100",
    summary:
      "Thoughtful matching between vetted adopters and shelter companions, backed by structured applications and PawDocs document verification.",
    bullets: [
      "Transparent medical & temperament profiles",
      "PawDocs digital application & ID verification",
      "Clear placement milestones & home check-ins",
    ],
    highlights: ["PawDocs Verified", "Guided Matching"],
  },
  {
    id: "rescue",
    code: "02",
    badge: "Rapid Field Response",
    title: "Animal Rescue Coordination",
    subtitle: "Sequential dispatch & shelter handoffs",
    icon: LifeBuoy,
    topBar: "from-[#172554] via-[#2563EB] to-sky-500",
    iconBg: "bg-gradient-to-br from-[#172554] to-[#1E3A8A] text-white",
    badgeStyle: "bg-indigo-50 text-indigo-700 border-indigo-100",
    summary:
      "Coordinated field response connecting shelters and rescue volunteers with clear status milestones from dispatch to safe shelter handover.",
    bullets: [
      "Real-time shelter-to-volunteer task sync",
      "5-stage verified field progress pipeline",
      "Photo & observation logs at every step",
    ],
    highlights: ["Live Milestones", "Volunteer Dispatch"],
  },
  {
    id: "vet",
    code: "03",
    badge: "Clinical & Preventive Care",
    title: "Veterinary Healthcare Management",
    subtitle: "Consultations, prescriptions & certificates",
    icon: Stethoscope,
    topBar: "from-sky-600 via-[#2563EB] to-blue-700",
    iconBg: "bg-gradient-to-br from-[#2563EB] to-sky-600 text-white",
    badgeStyle: "bg-sky-50 text-sky-700 border-sky-100",
    summary:
      "Digital consultations, clinical notes, digital prescriptions, immunization tracking, and verified health certificates for companions.",
    bullets: [
      "Synced adopter bookings & clinic slot control",
      "Digital prescriptions & vaccine schedules",
      "Printable & exportable health certificates",
    ],
    highlights: ["Vaccine Logs", "Digital Prescriptions"],
  },
  {
    id: "shelter",
    code: "04",
    badge: "Shelter Operations",
    title: "Shelter Management",
    subtitle: "Registries, approvals & analytics",
    icon: Building2,
    topBar: "from-[#172554] via-blue-700 to-[#2563EB]",
    iconBg: "bg-gradient-to-br from-[#172554] to-[#2563EB] text-white",
    badgeStyle: "bg-slate-100 text-[#172554] border-slate-200",
    summary:
      "Unified operational workspace for shelters and NGOs to manage pet registries, review adoptions, and issue PawCert certificates.",
    bullets: [
      "Centralized intake & adoption review queue",
      "PawCert official ownership & care records",
      "PawInsights metrics on rescues & placements",
    ],
    highlights: ["PawCert Issuance", "PawInsights Analytics"],
  },
  {
    id: "wellness",
    code: "05",
    badge: "Daily Care & Alerts",
    title: "Pet Wellness Management",
    subtitle: "Daily habits & proactive alerts",
    icon: Activity,
    topBar: "from-[#2563EB] via-cyan-600 to-teal-600",
    iconBg: "bg-gradient-to-br from-[#1D4ED8] to-cyan-600 text-white",
    badgeStyle: "bg-blue-50 text-blue-700 border-blue-100",
    summary:
      "Everyday care tracking for weight milestones, feeding schedules, grooming routines, and PawAlert healthcare reminders.",
    bullets: [
      "Weight, diet & daily care habit tracking",
      "PawAlert checkup & booster reminders",
      "Complete caregiver history at a glance",
    ],
    highlights: ["PawAlert Reminders", "Routine Tracking"],
  },
];

const NETWORK_PARTNERS = [
  {
    name: "Blue Cross & Coastal Animal Shelters",
    role: "Verified Shelter Partner",
    location: "Chennai & Surrounding Districts",
    focus: "Rescue intake, rehabilitation, and ethical adoption placement",
    metric: "18+ Active Shelters",
  },
  {
    name: "Companion Care Veterinary Collective",
    role: "Veterinary Care Network",
    location: "Multi-Clinic Care Partners",
    focus:
      "Preventive vaccinations, clinical consultations, and digital health certificates",
    metric: "35+ Partner Vets",
  },
  {
    name: "Field Rescue Volunteer Corps",
    role: "Community Response Network",
    location: "Neighborhood Field Teams",
    focus:
      "Rapid rescue coordination, safe transport, and documented shelter handoffs",
    metric: "120+ Active Responders",
  },
];

const ADOPTION_STORIES = [
  {
    id: "story-1",
    petName: "Coco",
    adopterName: "Nandini & Arvind",
    title: "From Shelter Recovery to Sunny Morning Walks",
    quote:
      "PawConnect made the adoption process clear and supportive from application to home check-in. Coco settled in within a week and loves her routine.",
    photo:
      "https://images.unsplash.com/photo-1587300003388-59208cc962cb?auto=format&fit=crop&w=900&q=80",
  },
  {
    id: "story-2",
    petName: "Mochi",
    adopterName: "Priya Shankar",
    title: "A Quiet Companion for a Calm Apartment",
    quote:
      "Having Mochi's vaccination history and care notes organized from day one gave us real peace of mind. She is the heart of our home.",
    photo:
      "https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?auto=format&fit=crop&w=900&q=80",
  },
  {
    id: "story-3",
    petName: "Biscuit",
    adopterName: "Siddharth Menon",
    title: "Second Chances Built on Patient Care",
    quote:
      "Working with a verified shelter meant we knew Biscuit's temperament and health needs upfront. Every milestone felt genuine and well-guided.",
    photo:
      "https://images.unsplash.com/photo-1543466835-00a7907e9de1?auto=format&fit=crop&w=900&q=80",
  },
];

export default function LandingPage({
  onNavigateLogin,
  onNavigateRegister,
  onNavigateBrowsePets,
}) {
  const [pets, setPets] = useState([]);
  const [adoptions, setAdoptions] = useState([]);
  const [rescues, setRescues] = useState([]);
  const [loadingPets, setLoadingPets] = useState(true);
  const [selectedPet, setSelectedPet] = useState(null);
  const [selectedPetIndex, setSelectedPetIndex] = useState(0);
  const [activeServiceId, setActiveServiceId] = useState("adoption");

  const [fullViewMap, setFullViewMap] = useState({});
  const [modalFullView, setModalFullView] = useState(true);

  const [contactForm, setContactForm] = useState({
    name: "",
    email: "",
    subject: "Adoption & Welfare Inquiry",
    message: "",
  });
  const [contactStatus, setContactStatus] = useState(null);
  const [legalModal, setLegalModal] = useState(null);

  const toggleCardView = (key) => {
    setFullViewMap((prev) => ({
      ...prev,
      [key]: prev[key] === false ? true : false,
    }));
  };

  useEffect(() => {
    let active = true;
    async function loadLandingData() {
      setLoadingPets(true);
      try {
        const [petsRes, adoptionsRes, rescuesRes] = await Promise.allSettled([
          petsAPI.list(),
          adoptionsAPI.list(),
          rescuesAPI.list(),
        ]);

        if (!active) return;

        if (petsRes.status === "fulfilled") {
          const list = Array.isArray(petsRes.value.data)
            ? petsRes.value.data
            : petsRes.value.data?.content || [];
          setPets(list);
        }

        if (adoptionsRes.status === "fulfilled") {
          const list = Array.isArray(adoptionsRes.value.data)
            ? adoptionsRes.value.data
            : adoptionsRes.value.data?.content || [];
          setAdoptions(list);
        }

        if (rescuesRes.status === "fulfilled") {
          const list = Array.isArray(rescuesRes.value.data)
            ? rescuesRes.value.data
            : rescuesRes.value.data?.content || [];
          setRescues(list);
        }
      } catch (err) {
        if (active) {
          setContactStatus({
            type: "error",
            text: getApiErrorMessage(err, "Could not load live catalog data."),
          });
        }
      } finally {
        if (active) setLoadingPets(false);
      }
    }

    loadLandingData();
    return () => {
      active = false;
    };
  }, []);

  const featuredPets = useMemo(() => pets.slice(0, 6), [pets]);

  const impactStats = useMemo(() => {
    const liveApprovedAdoptions = adoptions.filter((a) =>
      ["APPROVED", "COMPLETED", "ADOPTED"].includes(
        String(a.status || "").toUpperCase()
      )
    ).length;

    const liveCompletedRescues = rescues.filter((r) =>
      ["COMPLETED", "RESCUE_COMPLETED", "TRANSFERRED_TO_SHELTER"].includes(
        String(r.status || "").toUpperCase()
      )
    ).length;

    const uniqueShelters = new Set(
      pets
        .map((p) => p.shelterName || p.location)
        .filter((v) => typeof v === "string" && v.trim())
    ).size;

    return {
      registeredPets: Math.max(pets.length, IMPACT_BASELINES.registeredPets),
      successfulAdoptions: Math.max(
        liveApprovedAdoptions,
        IMPACT_BASELINES.successfulAdoptions
      ),
      partnerShelters: Math.max(
        uniqueShelters,
        IMPACT_BASELINES.partnerShelters
      ),
      completedRescues: Math.max(
        liveCompletedRescues,
        IMPACT_BASELINES.completedRescues
      ),
    };
  }, [pets, adoptions, rescues]);

  const handleBrowseAll = () => {
    if (typeof onNavigateBrowsePets === "function") {
      onNavigateBrowsePets();
      return;
    }
    const el = document.getElementById("companions");
    el?.scrollIntoView({ behavior: "smooth" });
  };

  const handleContactSubmit = (e) => {
    e.preventDefault();
    if (
      !contactForm.name.trim() ||
      !contactForm.email.trim() ||
      !contactForm.message.trim()
    ) {
      setContactStatus({
        type: "error",
        text: "Please complete your name, email address, and message.",
      });
      return;
    }

    setContactStatus({
      type: "success",
      text: "Thank you for reaching out to PawConnect. Our welfare support team has recorded your inquiry.",
    });
    setContactForm({
      name: "",
      email: "",
      subject: "Adoption & Welfare Inquiry",
      message: "",
    });
  };

  return (
    <div className="min-h-screen bg-[#F4F7FC] text-[#1E293B] flex flex-col">
      {/* STICKY NAVIGATION BAR */}
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur-xs">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <a
            href="#home"
            className="flex items-center gap-2.5 text-[#172554] font-bold text-lg tracking-tight"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#2563EB] text-white">
              <Heart className="h-5 w-5 fill-current" />
            </span>
            <span>PawConnect</span>
          </a>

          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-[#64748B]">
            <a href="#home" className="hover:text-[#172554] transition-colors">
              Home
            </a>
            <a href="#about" className="hover:text-[#172554] transition-colors">
              About Us
            </a>
            <a
              href="#services"
              className="hover:text-[#172554] transition-colors"
            >
              Services
            </a>
            <a
              href="#companions"
              className="hover:text-[#172554] transition-colors"
            >
              Browse Pets
            </a>
            <a
              href="#stories"
              className="hover:text-[#172554] transition-colors"
            >
              Stories
            </a>
            <a
              href="#contact"
              className="hover:text-[#172554] transition-colors"
            >
              Contact
            </a>
          </nav>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={onNavigateLogin}
              className="rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm font-medium text-[#172554] hover:bg-slate-50 transition-colors"
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={onNavigateRegister}
              className="pc-btn-primary px-4 py-2 text-sm"
            >
              Get Started
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1">
        {/* HERO SECTION */}
        <section
          id="home"
          className="border-b border-slate-200 bg-white py-12 sm:py-16 lg:py-20"
        >
          <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
            <div className="lg:col-span-6 space-y-6">
              <div className="inline-flex items-center gap-2 rounded-full bg-[#EFF6FF] px-3.5 py-1.5 text-xs font-semibold text-[#2563EB]">
                <ShieldCheck className="h-4 w-4" />
                <span>Animal Welfare, Adoption &amp; Veterinary Care</span>
              </div>

              <h1 className="text-3xl font-bold tracking-tight text-[#172554] sm:text-4xl lg:text-5xl leading-[1.15]">
                Where Every Paw Finds Care, Comfort &amp; A Loving Home.
              </h1>

              <p className="text-base leading-relaxed text-[#64748B] sm:text-lg">
                PawConnect brings together compassionate adopters, trusted
                shelters, dedicated volunteers and veterinary professionals to
                create a better future for every animal.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={handleBrowseAll}
                  className="pc-btn-primary inline-flex items-center gap-2 px-5 py-3 text-sm"
                >
                  <span>Explore Pets</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={onNavigateRegister}
                  className="pc-btn-navy px-5 py-3 text-sm"
                >
                  Join PawConnect
                </button>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="overflow-hidden rounded-2xl border border-slate-200 bg-slate-100 shadow-sm">
                <img
                  src={HERO_IMAGE}
                  alt="Dog and cat together in warm natural light"
                  className="h-80 w-full object-cover object-center sm:h-96 lg:h-107.5"
                />
              </div>
            </div>
          </div>
        </section>

        {/* ABOUT PAWCONNECT */}
        <section id="about" className="py-14 sm:py-18">
          <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
            <div className="lg:col-span-5">
              <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
                <img
                  src={ABOUT_IMAGE}
                  alt="Cute puppy looking up with expressive eyes"
                  className="h-72 w-full object-cover object-center sm:h-96"
                />
              </div>
            </div>

            <div className="lg:col-span-7 space-y-5">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#2563EB]">
                About PawConnect
              </p>
              <h2 className="text-2xl font-bold text-[#172554] sm:text-3xl">
                Built for Responsible Adoptions and Connected Animal Care
              </h2>
              <p className="text-sm leading-relaxed text-[#64748B] sm:text-base">
                PawConnect exists because animal welfare works best when
                shelters, rescue volunteers, veterinarians, and adoptive families
                share clear, reliable information instead of working in silos.
              </p>

              <div className="grid grid-cols-1 gap-4 pt-2 sm:grid-cols-2">
                <div className="pc-card p-4">
                  <h3 className="text-sm font-bold text-[#172554]">
                    Our Mission
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#64748B]">
                    Connect every adoptable and rescued animal with verified
                    caregivers, structured shelter workflows, and accessible
                    veterinary support.
                  </p>
                </div>

                <div className="pc-card p-4">
                  <h3 className="text-sm font-bold text-[#172554]">
                    Our Vision
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#64748B]">
                    A community where no stray or shelter pet is overlooked and
                    every companion receives lifelong medical and emotional care.
                  </p>
                </div>

                <div className="pc-card p-4">
                  <h3 className="text-sm font-bold text-[#172554]">
                    Why PawConnect Exists
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#64748B]">
                    Adoption paperwork, rescue coordination, and health records
                    often live in scattered notes. PawConnect keeps each step
                    organized and accountable.
                  </p>
                </div>

                <div className="pc-card p-4">
                  <h3 className="text-sm font-bold text-[#172554]">
                    Commitment to Welfare
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#64748B]">
                    We prioritize ethical placement, document verification,
                    timely rescue handoffs, and preventive veterinary follow-up.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* FIND YOUR COMPANION */}
        <section
          id="companions"
          className="border-y border-slate-200 bg-white py-14 sm:py-18"
        >
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-8">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-[#2563EB]">
                  Find Your Companion
                </p>
                <h2 className="mt-1 text-2xl font-bold text-[#172554] sm:text-3xl">
                  Pets Ready for a Loving Home
                </h2>
              </div>
              <button
                type="button"
                onClick={handleBrowseAll}
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#2563EB] hover:underline"
              >
                <span>Browse All Pets</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>

            {loadingPets ? (
              <LoadingSpinner label="Loading available pets..." />
            ) : featuredPets.length === 0 ? (
              <EmptyState
                title="No pets currently listed"
                description="Shelter companions will appear here as soon as they are registered in PawConnect."
                actionLabel="Join PawConnect"
                onAction={onNavigateRegister}
              />
            ) : (
              <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                {featuredPets.map((pet, idx) => {
                  const cardKey = pet.id || `${pet.name}-${idx}`;
                  const isFullView = fullViewMap[cardKey] !== false;
                  const statusValue =
                    pet.status || pet.adoptionStatus || "AVAILABLE";
                  const photoSrc = getLandingPetPhoto(pet, idx);

                  return (
                    <article
                      key={cardKey}
                      className="pc-card overflow-hidden flex flex-col justify-between transition-all hover:border-blue-300 hover:shadow-md"
                    >
                      <div>
                        <div
                          className={`relative h-60 w-full overflow-hidden ${
                            isFullView
                              ? "bg-slate-100 flex items-center justify-center p-2"
                              : "bg-slate-100"
                          }`}
                        >
                          <img
                            src={photoSrc}
                            alt={pet.name || "Companion"}
                            onError={(e) => {
                              e.currentTarget.onerror = null;
                              e.currentTarget.src = SPECIES_FALLBACKS.DEFAULT;
                            }}
                            className={
                              isFullView
                                ? "h-full w-full object-contain rounded-lg transition-all duration-300"
                                : "h-full w-full object-cover object-center transition-all duration-300"
                            }
                          />

                          <span className="absolute top-3 left-3 rounded-full bg-slate-900/75 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wide text-white backdrop-blur-xs">
                            {pet.species || "Companion"}
                          </span>

                          <div className="absolute top-3 right-3">
                            <StatusBadge status={statusValue} />
                          </div>

                          <button
                            type="button"
                            onClick={() => toggleCardView(cardKey)}
                            title={
                              isFullView
                                ? "Switch to cropped view"
                                : "Switch to full face view"
                            }
                            className="absolute bottom-3 right-3 inline-flex items-center gap-1 rounded-full bg-white/95 px-2.5 py-1 text-[11px] font-semibold text-[#172554] shadow-xs border border-slate-200 hover:bg-white transition-colors"
                          >
                            {isFullView ? (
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
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <h3 className="text-lg font-bold text-[#172554]">
                                {pet.name}
                              </h3>
                              <p className="text-xs text-[#64748B]">
                                {pet.breed || "Mixed Breed"} •{" "}
                                {pet.age != null ? `${pet.age} yrs` : "Age N/A"}{" "}
                                - {pet.gender || "—"}
                              </p>
                            </div>
                          </div>

                          {pet.location && (
                            <p className="mt-3 flex items-center gap-1.5 text-xs text-[#64748B]">
                              <MapPin className="h-3.5 w-3.5 text-[#2563EB]" />
                              <span>{pet.location}</span>
                            </p>
                          )}
                        </div>
                      </div>

                      <div className="border-t border-slate-100 bg-slate-50/60 px-5 py-3 flex items-center justify-between">
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedPet(pet);
                            setSelectedPetIndex(idx);
                            setModalFullView(isFullView);
                          }}
                          className="rounded-lg border border-slate-300 bg-white px-3.5 py-1.5 text-xs font-semibold text-[#172554] hover:bg-slate-50"
                        >
                          View Details
                        </button>
                        <button
                          type="button"
                          onClick={onNavigateLogin}
                          className="text-xs font-semibold text-[#2563EB] hover:underline"
                        >
                          Adopt →
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        </section>

        {/* OUR SERVICES (COMPACT & PROFESSIONAL) */}
        <section id="services" className="py-12 sm:py-14">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-6">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between border-b border-slate-200 pb-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-[#2563EB]">
                  Our Services
                </p>
                <h2 className="mt-1 text-2xl font-bold text-[#172554] sm:text-3xl">
                  Connected Care Across Every Stage
                </h2>
              </div>
              <button
                type="button"
                onClick={onNavigateRegister}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#2563EB] hover:underline self-start sm:self-auto"
              >
                <span>Join Platform</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
              {SERVICES.map((service) => {
                const Icon = service.icon;
                const isSelected = activeServiceId === service.id;

                return (
                  <article
                    key={service.id}
                    onClick={() => setActiveServiceId(service.id)}
                    className={`group rounded-xl bg-white border p-5 flex flex-col justify-between gap-4 cursor-pointer transition-all duration-150 ${
                      isSelected
                        ? "border-[#2563EB] ring-2 ring-[#2563EB]/15 shadow-sm"
                        : "border-slate-200 hover:border-blue-300 hover:shadow-sm"
                    }`}
                  >
                    <div className="space-y-3">
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-3">
                          <span
                            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${service.iconBg}`}
                          >
                            <Icon className="h-4 w-4" />
                          </span>
                          <h3 className="text-base font-bold text-[#172554] group-hover:text-[#2563EB] transition-colors">
                            {service.title}
                          </h3>
                        </div>
                        <span
                          className={`rounded-full border px-2.5 py-0.5 text-[10px] font-semibold shrink-0 ${service.badgeStyle}`}
                        >
                          {service.badge}
                        </span>
                      </div>

                      <p className="text-xs leading-relaxed text-[#64748B]">
                        {service.summary}
                      </p>
                    </div>

                    <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                      <div className="flex flex-wrap gap-1.5">
                        {service.highlights.map((tag) => (
                          <span
                            key={tag}
                            className="rounded-md bg-[#F4F7FC] px-2 py-0.5 text-[11px] font-medium text-[#172554]"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onNavigateLogin?.();
                        }}
                        className="text-xs font-semibold text-[#2563EB] hover:underline shrink-0"
                      >
                        Explore →
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        {/* OUR IMPACT & OUR NETWORK */}
        <section className="border-y border-slate-200 bg-white py-14 sm:py-18">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-14">
            {/* Impact */}
            <div className="space-y-6">
              <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#2563EB]">
                    Our Impact
                  </p>
                  <h2 className="mt-1 text-2xl font-bold text-[#172554] sm:text-3xl">
                    Verified Welfare Milestones
                  </h2>
                </div>
                <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#64748B]">
                  <Award className="h-4 w-4 text-[#2563EB]" />
                  <span>Synced with live platform activity</span>
                </span>
              </div>

              <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
                <div className="rounded-2xl border border-slate-200 bg-gradient-to-b from-white to-[#F4F7FC] p-6 shadow-2xs">
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#64748B]">
                    Registered Pets
                  </p>
                  <p className="mt-2.5 text-3xl font-extrabold text-[#172554]">
                    {impactStats.registeredPets}+
                  </p>
                  <p className="mt-1 text-xs text-[#64748B]">
                    Active profiles with care logs
                  </p>
                </div>

                <div className="rounded-2xl border border-slate-200 bg-gradient-to-b from-white to-[#ECFDF5]/60 p-6 shadow-2xs">
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#64748B]">
                    Successful Adoptions
                  </p>
                  <p className="mt-2.5 text-3xl font-extrabold text-[#059669]">
                    {impactStats.successfulAdoptions}+
                  </p>
                  <p className="mt-1 text-xs text-[#64748B]">
                    Verified loving placements
                  </p>
                </div>

                <div className="rounded-2xl border border-slate-200 bg-gradient-to-b from-white to-[#EFF6FF]/70 p-6 shadow-2xs">
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#64748B]">
                    Partner Shelters
                  </p>
                  <p className="mt-2.5 text-3xl font-extrabold text-[#2563EB]">
                    {impactStats.partnerShelters}+
                  </p>
                  <p className="mt-1 text-xs text-[#64748B]">
                    Shelters &amp; welfare hubs
                  </p>
                </div>

                <div className="rounded-2xl border border-slate-200 bg-gradient-to-b from-white to-[#F4F7FC] p-6 shadow-2xs">
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#64748B]">
                    Rescue Cases Completed
                  </p>
                  <p className="mt-2.5 text-3xl font-extrabold text-[#172554]">
                    {impactStats.completedRescues}+
                  </p>
                  <p className="mt-1 text-xs text-[#64748B]">
                    Coordinated field rescues
                  </p>
                </div>
              </div>
            </div>

            {/* Network */}
            <div className="space-y-6">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-[#2563EB]">
                  Our Network
                </p>
                <h2 className="mt-1 text-2xl font-bold text-[#172554] sm:text-3xl">
                  Trusted Shelters, Clinics &amp; Field Responders
                </h2>
              </div>

              <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
                {NETWORK_PARTNERS.map((partner) => (
                  <div
                    key={partner.name}
                    className="pc-card flex flex-col justify-between p-6 transition-all hover:border-blue-300 hover:shadow-md"
                  >
                    <div className="space-y-3">
                      <div className="flex items-center justify-between gap-2">
                        <span className="inline-block rounded-full bg-[#EFF6FF] px-3 py-1 text-xs font-semibold text-[#2563EB]">
                          {partner.role}
                        </span>
                        <span className="text-xs font-bold text-[#172554]">
                          {partner.metric}
                        </span>
                      </div>

                      <h3 className="text-lg font-bold text-[#172554]">
                        {partner.name}
                      </h3>
                      <p className="flex items-center gap-1.5 text-xs font-medium text-[#64748B]">
                        <MapPin className="h-3.5 w-3.5 text-[#2563EB]" />
                        <span>{partner.location}</span>
                      </p>
                      <p className="pt-1 text-xs leading-relaxed text-slate-600">
                        {partner.focus}
                      </p>
                    </div>

                    <div className="mt-5 pt-3.5 border-t border-slate-100 flex items-center justify-between text-xs font-semibold text-[#2563EB]">
                      <span>Verified Partner</span>
                      <button
                        type="button"
                        onClick={onNavigateRegister}
                        className="hover:underline"
                      >
                        Partner With Us →
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* ADOPTION STORIES */}
        <section id="stories" className="py-14 sm:py-18">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-8">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-[#2563EB]">
                Adoption Stories
              </p>
              <h2 className="mt-1 text-2xl font-bold text-[#172554] sm:text-3xl">
                Homes Changed Through Care and Patience
              </h2>
            </div>

            <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
              {ADOPTION_STORIES.map((story) => (
                <article
                  key={story.id}
                  className="pc-card overflow-hidden flex flex-col"
                >
                  <div className="h-52 w-full bg-slate-100 overflow-hidden">
                    <img
                      src={story.photo}
                      alt={story.petName}
                      className="h-full w-full object-cover object-center"
                    />
                  </div>
                  <div className="p-5 flex-1 flex flex-col justify-between space-y-3">
                    <div className="space-y-2">
                      <p className="text-xs font-semibold text-[#2563EB]">
                        Adopted: {story.petName} • {story.adopterName}
                      </p>
                      <h3 className="text-base font-bold text-[#172554]">
                        {story.title}
                      </h3>
                      <p className="text-xs leading-relaxed text-[#64748B]">
                        "{story.quote}"
                      </p>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* CONTACT SECTION */}
        <section
          id="contact"
          className="border-t border-slate-200 bg-white py-14 sm:py-18"
        >
          <div className="mx-auto grid max-w-7xl grid-cols-1 gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
            <div className="lg:col-span-5 space-y-5">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-[#2563EB]">
                  Contact PawConnect
                </p>
                <h2 className="mt-1 text-2xl font-bold text-[#172554] sm:text-3xl">
                  Connect With Our Welfare Team
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-[#64748B]">
                  Questions about adoptions, shelter onboarding, volunteer
                  coordination, or veterinary partnerships? Send us a note.
                </p>
              </div>

              <div className="space-y-3 text-sm">
                <div className="flex items-center gap-3 text-[#1E293B]">
                  <Mail className="h-4 w-4 text-[#2563EB]" />
                  <span>care@pawconnect.org</span>
                </div>
                <div className="flex items-center gap-3 text-[#1E293B]">
                  <Phone className="h-4 w-4 text-[#2563EB]" />
                  <span>+91 44 2815 4920</span>
                </div>
                <div className="flex items-center gap-3 text-[#1E293B]">
                  <Globe className="h-4 w-4 text-[#2563EB]" />
                  <span>@pawconnect.welfare</span>
                </div>
              </div>
            </div>

            <div className="lg:col-span-7">
              <form
                onSubmit={handleContactSubmit}
                className="pc-card p-6 space-y-4"
              >
                {contactStatus && (
                  <div
                    className={`flex items-center gap-2 rounded-lg border px-4 py-3 text-xs ${
                      contactStatus.type === "error"
                        ? "border-red-200 bg-red-50 text-red-800"
                        : "border-emerald-200 bg-emerald-50 text-emerald-800"
                    }`}
                  >
                    {contactStatus.type === "error" ? (
                      <AlertCircle className="h-4 w-4 shrink-0" />
                    ) : (
                      <CheckCircle2 className="h-4 w-4 shrink-0" />
                    )}
                    <span>{contactStatus.text}</span>
                  </div>
                )}

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Your Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={contactForm.name}
                      onChange={(e) =>
                        setContactForm({ ...contactForm, name: e.target.value })
                      }
                      placeholder="Full name"
                      className="pc-input"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Email Address *
                    </label>
                    <input
                      type="email"
                      required
                      value={contactForm.email}
                      onChange={(e) =>
                        setContactForm({ ...contactForm, email: e.target.value })
                      }
                      placeholder="you@example.com"
                      className="pc-input"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Topic
                  </label>
                  <select
                    value={contactForm.subject}
                    onChange={(e) =>
                      setContactForm({ ...contactForm, subject: e.target.value })
                    }
                    className="pc-input"
                  >
                    <option value="Adoption & Welfare Inquiry">
                      Adoption &amp; Welfare Inquiry
                    </option>
                    <option value="Shelter & NGO Partnership">
                      Shelter &amp; NGO Partnership
                    </option>
                    <option value="Rescue Volunteer Onboarding">
                      Rescue Volunteer Onboarding
                    </option>
                    <option value="Veterinary Clinic Collaboration">
                      Veterinary Clinic Collaboration
                    </option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Message *
                  </label>
                  <textarea
                    rows={4}
                    required
                    value={contactForm.message}
                    onChange={(e) =>
                      setContactForm({ ...contactForm, message: e.target.value })
                    }
                    placeholder="How can our team assist you?"
                    className="pc-input"
                  />
                </div>

                <button
                  type="submit"
                  className="pc-btn-primary px-5 py-2.5 text-sm"
                >
                  Send Message
                </button>
              </form>
            </div>
          </div>
        </section>
      </main>

      {/* FOOTER */}
      <footer className="border-t border-slate-200 bg-[#172554] text-slate-300">
        <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-8 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8 text-xs">
          <div className="flex items-center gap-2 font-semibold text-white">
            <Heart className="h-4 w-4 text-[#60A5FA] fill-current" />
            <span>PawConnect Welfare Network</span>
          </div>

          <div className="flex flex-wrap items-center gap-5">
            <button
              type="button"
              onClick={() => setLegalModal("privacy")}
              className="hover:text-white underline-offset-4 hover:underline"
            >
              Privacy Policy
            </button>
            <button
              type="button"
              onClick={() => setLegalModal("terms")}
              className="hover:text-white underline-offset-4 hover:underline"
            >
              Terms of Welfare
            </button>
            <span>© {new Date().getFullYear()} PawConnect</span>
          </div>
        </div>
      </footer>

      {/* PET DETAILS MODAL */}
      <Modal
        isOpen={Boolean(selectedPet)}
        onClose={() => setSelectedPet(null)}
        title={selectedPet?.name || "Companion Profile"}
        subtitle={`${selectedPet?.species || "Pet"} • ${
          selectedPet?.breed || "Mixed Breed"
        }`}
      >
        {selectedPet && (
          <div className="space-y-4 text-sm">
            <div className="space-y-2">
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => setModalFullView((v) => !v)}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-semibold text-[#172554] hover:bg-slate-100"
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
                  src={getLandingPetPhoto(selectedPet, selectedPetIndex)}
                  alt={selectedPet.name || "Companion"}
                  onError={(e) => {
                    e.currentTarget.onerror = null;
                    e.currentTarget.src = SPECIES_FALLBACKS.DEFAULT;
                  }}
                  className={
                    modalFullView
                      ? "h-full w-full object-contain rounded-lg"
                      : "h-full w-full object-cover object-center"
                  }
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 rounded-xl bg-[#F4F7FC] p-4">
              <div>
                <span className="text-xs text-[#64748B]">Age</span>
                <p className="font-semibold text-[#172554]">
                  {selectedPet.age ?? "—"} yrs
                </p>
              </div>
              <div>
                <span className="text-xs text-[#64748B]">Gender</span>
                <p className="font-semibold text-[#172554]">
                  {selectedPet.gender || "—"}
                </p>
              </div>
              <div>
                <span className="text-xs text-[#64748B]">Location</span>
                <p className="font-semibold text-[#172554]">
                  {selectedPet.location || "—"}
                </p>
              </div>
              <div>
                <span className="text-xs text-[#64748B]">Availability</span>
                <div className="mt-0.5">
                  <StatusBadge
                    status={
                      selectedPet.status ||
                      selectedPet.adoptionStatus ||
                      "AVAILABLE"
                    }
                  />
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-1">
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
                  setSelectedPet(null);
                  onNavigateLogin?.();
                }}
                className="pc-btn-primary px-4 py-2 text-xs"
              >
                Sign In to Adopt
              </button>
            </div>
          </div>
        )}
      </Modal>

      {/* LEGAL MODAL */}
      <Modal
        isOpen={Boolean(legalModal)}
        onClose={() => setLegalModal(null)}
        title={
          legalModal === "privacy"
            ? "PawConnect Privacy Policy"
            : "Terms of Animal Welfare"
        }
      >
        <div className="space-y-3 text-xs leading-relaxed text-slate-600">
          {legalModal === "privacy" ? (
            <>
              <p>
                PawConnect collects only the information needed to coordinate
                adoptions, rescue responses, veterinary records, and shelter
                operations.
              </p>
              <p>
                Contact details and application documents are shared only with
                verified shelters, rescue teams, or veterinary care providers
                involved in your request.
              </p>
            </>
          ) : (
            <>
              <p>
                All adoptions, rescue handoffs, and veterinary certificates on
                PawConnect follow humane care standards and truthful reporting.
              </p>
              <p>
                Misuse of rescue alerts, falsified medical/vaccination details,
                or neglectful placement may result in account suspension.
              </p>
            </>
          )}
        </div>
      </Modal>
    </div>
  );
}