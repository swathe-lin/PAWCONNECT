import React, { useEffect, useMemo, useState } from "react";
import {
  Heart,
  Search,
  MapPin,
  ArrowLeft,
  Sparkles,
  Filter,
  Maximize2,
  Crop,
} from "lucide-react";
import StatusBadge from "../components/ui/StatusBadge";
import LoadingSpinner from "../components/ui/LoadingSpinner";
import EmptyState from "../components/ui/EmptyState";
import Modal from "../components/ui/Modal";
import { petsAPI, getApiErrorMessage } from "../services/api";

const BREED_PHOTOS = {
  // Dogs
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

  // Cats
  PERSIAN:
    "https://images.unsplash.com/photo-1518791841217-8f162f1e1131?auto=format&fit=crop&w=900&q=80",
  SIAMESE:
    "https://images.unsplash.com/photo-1513245543132-31f507417b26?auto=format&fit=crop&w=900&q=80",
  "MAINE COON":
    "https://images.unsplash.com/photo-1533738363-b7f9aef128ce?auto=format&fit=crop&w=900&q=80",
  BENGAL:
    "https://images.unsplash.com/photo-1592194996308-7b43878e84a6?auto=format&fit=crop&w=900&q=80",
  RAGDOLL:
    "https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?auto=format&fit=crop&w=900&q=80",

  // Rabbits
  "HOLLAND LOP":
    "https://images.unsplash.com/photo-1585110396000-c9ffd4e4b308?auto=format&fit=crop&w=900&q=80",
  "MINI REX":
    "https://images.unsplash.com/photo-1535241749838-299277b6305f?auto=format&fit=crop&w=900&q=80",
  LIONHEAD:
    "https://images.unsplash.com/photo-1591382386627-349b692688ff?auto=format&fit=crop&w=900&q=80",

  // Birds
  BUDGIE:
    "https://images.unsplash.com/photo-1552728089-57bdde30beb3?auto=format&fit=crop&w=900&q=80",
  COCKATIEL:
    "https://images.unsplash.com/photo-1522926193341-e9ffd686c60f?auto=format&fit=crop&w=900&q=80",
  LOVEBIRD:
    "https://images.unsplash.com/photo-1452570053594-1b985d6ea890?auto=format&fit=crop&w=900&q=80",
  CONURE:
    "https://images.unsplash.com/photo-1544633431-378e6b43281d?auto=format&fit=crop&w=900&q=80",

  // Mice
  "FANCY MOUSE":
    "https://images.unsplash.com/photo-1425082661705-1834bfd09dca?auto=format&fit=crop&w=900&q=80",
  "DWARF MOUSE":
    "https://images.unsplash.com/photo-1548767797-d8c844163c4c?auto=format&fit=crop&w=900&q=80",
  "SATIN MOUSE":
    "https://images.unsplash.com/photo-1516934024742-b461fba47600?auto=format&fit=crop&w=900&q=80",
};

const SPECIES_GALLERIES = {
  DOG: [
    BREED_PHOTOS["GOLDEN RETRIEVER"],
    BREED_PHOTOS.INDIE,
    BREED_PHOTOS.BEAGLE,
    BREED_PHOTOS["GERMAN SHEPHERD"],
    BREED_PHOTOS["SIBERIAN HUSKY"],
    BREED_PHOTOS.PUG,
  ],
  CAT: [
    BREED_PHOTOS.PERSIAN,
    BREED_PHOTOS.SIAMESE,
    BREED_PHOTOS["MAINE COON"],
    BREED_PHOTOS.BENGAL,
    BREED_PHOTOS.RAGDOLL,
  ],
  RABBIT: [
    BREED_PHOTOS["HOLLAND LOP"],
    BREED_PHOTOS["MINI REX"],
    BREED_PHOTOS.LIONHEAD,
  ],
  BIRD: [
    BREED_PHOTOS.BUDGIE,
    BREED_PHOTOS.COCKATIEL,
    BREED_PHOTOS.LOVEBIRD,
    BREED_PHOTOS.CONURE,
  ],
  MOUSE: [
    BREED_PHOTOS["FANCY MOUSE"],
    BREED_PHOTOS["DWARF MOUSE"],
    BREED_PHOTOS["SATIN MOUSE"],
  ],
  DEFAULT:
    "https://images.unsplash.com/photo-1548199973-03cce0bbc87b?auto=format&fit=crop&w=900&q=80",
};

const NAME_DEFAULTS = {
  BUDDY: {
    age: 2,
    location: "Nanganallur, Chennai",
    vaccinationNotes: "Rabies, DHPPiL & Dewormed (Up to date)",
    healthNotes: "Friendly, energetic, and vet-certified healthy.",
  },
  AIDEN: {
    age: 2,
    location: "Pallavaram, Chennai",
    vaccinationNotes: "Anti-Rabies & Core Canine Vaccines Complete",
    healthNotes: "Loyal, alert, and ready for an active family.",
  },
};

const SPECIES_DEFAULTS = {
  DOG: {
    age: 2,
    location: "Guindy, Chennai",
    vaccinationNotes: "Rabies & 7-in-1 Booster Complete",
    healthNotes: "Cleared by shelter veterinarian; active and social.",
  },
  CAT: {
    age: 2,
    location: "Velachery, Chennai",
    vaccinationNotes: "FVRCP & Rabies Vaccinations Complete",
    healthNotes: "Healthy indoor companion with regular wellness checks.",
  },
  RABBIT: {
    age: 1,
    location: "Pallavaram, Chennai",
    vaccinationNotes: "RHDV Wellness & Deworming Complete",
    healthNotes: "Healthy appetite and calm temperament.",
  },
  BIRD: {
    age: 1,
    location: "Mylapore, Chennai",
    vaccinationNotes: "Avian Health Screening Completed",
    healthNotes: "Active, bright plumage, and healthy diet.",
  },
  MOUSE: {
    age: 1,
    location: "Tambaram, Chennai",
    vaccinationNotes: "Small-Animal Wellness Check Passed",
    healthNotes: "Alert, clean, and gentle to handle.",
  },
};

const EXTRA_COMPANIONS = [
  // Dogs (additional breeds)
  {
    id: "seed-dog-beagle",
    name: "Barnaby",
    species: "DOG",
    breed: "Beagle",
    age: 2,
    gender: "MALE",
    status: "AVAILABLE",
    location: "Velachery, Chennai",
    shelterName: "City Paw Shelter",
    photoUrl: BREED_PHOTOS.BEAGLE,
    vaccinationNotes: "Rabies, DHPPiL, Dewormed",
    healthNotes: "Active, playful, and cleared by clinic vet.",
  },
  {
    id: "seed-dog-husky",
    name: "Koda",
    species: "DOG",
    breed: "Siberian Husky",
    age: 3,
    gender: "MALE",
    status: "AVAILABLE",
    location: "Adyar, Chennai",
    shelterName: "Coastal Paws Rescue",
    photoUrl: BREED_PHOTOS["SIBERIAN HUSKY"],
    vaccinationNotes: "Rabies, 7-in-1 Booster",
    healthNotes: "Healthy coat and joints; loves morning walks.",
  },
  {
    id: "seed-dog-gsd",
    name: "Nova",
    species: "DOG",
    breed: "German Shepherd",
    age: 2,
    gender: "FEMALE",
    status: "AVAILABLE",
    location: "Guindy, Chennai",
    shelterName: "Guardian Tails",
    photoUrl: BREED_PHOTOS["GERMAN SHEPHERD"],
    vaccinationNotes: "Full puppy & adult series complete",
    healthNotes: "Alert, well-socialized, and fit.",
  },
  {
    id: "seed-dog-pug",
    name: "Mochi",
    species: "DOG",
    breed: "Pug",
    age: 1,
    gender: "FEMALE",
    status: "AVAILABLE",
    location: "Nanganallur, Chennai",
    shelterName: "City Paw Shelter",
    photoUrl: BREED_PHOTOS.PUG,
    vaccinationNotes: "Core vaccines up to date",
    healthNotes: "Sweet apartment-friendly companion.",
  },

  // Cats (multiple breeds)
  {
    id: "seed-cat-persian",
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
    id: "seed-cat-siamese",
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
    id: "seed-cat-mainecoon",
    name: "Leo",
    species: "CAT",
    breed: "Maine Coon",
    age: 3,
    gender: "MALE",
    status: "AVAILABLE",
    location: "Sholinganallur, Chennai",
    shelterName: "Feline Friends Sanctuary",
    photoUrl: BREED_PHOTOS["MAINE COON"],
    vaccinationNotes: "All boosters current",
    healthNotes: "Gentle giant; healthy checkup.",
  },
  {
    id: "seed-cat-bengal",
    name: "Zuri",
    species: "CAT",
    breed: "Bengal",
    age: 2,
    gender: "FEMALE",
    status: "AVAILABLE",
    location: "Anna Nagar, Chennai",
    shelterName: "Feline Friends Sanctuary",
    photoUrl: BREED_PHOTOS.BENGAL,
    vaccinationNotes: "FVRCP & Rabies complete",
    healthNotes: "Energetic climber; vet certified healthy.",
  },
  {
    id: "seed-cat-ragdoll",
    name: "Snowball",
    species: "CAT",
    breed: "Ragdoll",
    age: 2,
    gender: "FEMALE",
    status: "AVAILABLE",
    location: "Pallavaram, Chennai",
    shelterName: "Whisker Haven",
    photoUrl: BREED_PHOTOS.RAGDOLL,
    vaccinationNotes: "FVRCP & Rabies complete",
    healthNotes: "Relaxed and affectionate indoor companion.",
  },

  // Rabbits (multiple breeds)
  {
    id: "seed-rabbit-lop",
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
    id: "seed-rabbit-rex",
    name: "Biscuit",
    species: "RABBIT",
    breed: "Mini Rex",
    age: 1,
    gender: "MALE",
    status: "AVAILABLE",
    location: "Chromepet, Chennai",
    shelterName: "Tiny Paws Rescue",
    photoUrl: BREED_PHOTOS["MINI REX"],
    vaccinationNotes: "Preventive wellness check passed",
    healthNotes: "Soft velvet coat; gentle temperament.",
  },
  {
    id: "seed-rabbit-lionhead",
    name: "Thumper",
    species: "RABBIT",
    breed: "Lionhead",
    age: 2,
    gender: "MALE",
    status: "AVAILABLE",
    location: "Velachery, Chennai",
    shelterName: "Tiny Paws Rescue",
    photoUrl: BREED_PHOTOS.LIONHEAD,
    vaccinationNotes: "Preventive wellness check passed",
    healthNotes: "Fluffy mane and cheerful hops.",
  },

  // Birds (multiple breeds)
  {
    id: "seed-bird-budgie",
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
    id: "seed-bird-cockatiel",
    name: "Sunny",
    species: "BIRD",
    breed: "Cockatiel",
    age: 2,
    gender: "FEMALE",
    status: "AVAILABLE",
    location: "Besant Nagar, Chennai",
    shelterName: "Feathered Wings Care",
    photoUrl: BREED_PHOTOS.COCKATIEL,
    vaccinationNotes: "Avian wellness check completed",
    healthNotes: "Friendly crest bird; eats pellets & veggies.",
  },
  {
    id: "seed-bird-lovebird",
    name: "Mango",
    species: "BIRD",
    breed: "Lovebird",
    age: 1,
    gender: "FEMALE",
    status: "AVAILABLE",
    location: "Adyar, Chennai",
    shelterName: "Feathered Wings Care",
    photoUrl: BREED_PHOTOS.LOVEBIRD,
    vaccinationNotes: "Avian wellness check completed",
    healthNotes: "Playful and bright-eyed.",
  },
  {
    id: "seed-bird-conure",
    name: "Rio",
    species: "BIRD",
    breed: "Conure",
    age: 2,
    gender: "MALE",
    status: "AVAILABLE",
    location: "Guindy, Chennai",
    shelterName: "Feathered Wings Care",
    photoUrl: BREED_PHOTOS.CONURE,
    vaccinationNotes: "Avian wellness check completed",
    healthNotes: "Social and active companion bird.",
  },

  // Mice (multiple breeds)
  {
    id: "seed-mouse-fancy",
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
  {
    id: "seed-mouse-dwarf",
    name: "Peanut",
    species: "MOUSE",
    breed: "Dwarf Mouse",
    age: 1,
    gender: "FEMALE",
    status: "AVAILABLE",
    location: "Guindy, Chennai",
    shelterName: "Pocket Pets Shelter",
    photoUrl: BREED_PHOTOS["DWARF MOUSE"],
    vaccinationNotes: "Small-animal health check passed",
    healthNotes: "Healthy, curious little companion.",
  },
  {
    id: "seed-mouse-satin",
    name: "Oreo",
    species: "MOUSE",
    breed: "Satin Mouse",
    age: 1,
    gender: "MALE",
    status: "AVAILABLE",
    location: "Chromepet, Chennai",
    shelterName: "Pocket Pets Shelter",
    photoUrl: BREED_PHOTOS["SATIN MOUSE"],
    vaccinationNotes: "Small-animal health check passed",
    healthNotes: "Glossy coat and gentle disposition.",
  },
];

function hashString(str) {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = (hash * 31 + str.charCodeAt(i)) >>> 0;
  }
  return hash;
}

function getUniquePetPhoto(pet) {
  const direct =
    pet?.photoUrl || pet?.imageUrl || pet?.image || pet?.photo || "";
  if (typeof direct === "string" && direct.trim()) {
    return direct.trim();
  }

  const breedKey = String(pet?.breed || "").trim().toUpperCase();
  if (breedKey && BREED_PHOTOS[breedKey]) {
    return BREED_PHOTOS[breedKey];
  }

  const speciesKey = String(pet?.species || pet?.petType || "")
    .trim()
    .toUpperCase();
  const gallery = SPECIES_GALLERIES[speciesKey] || [SPECIES_GALLERIES.DEFAULT];
  const seedKey = `${pet?.id ?? ""}-${pet?.name ?? ""}-${pet?.breed ?? ""}`;
  return gallery[hashString(seedKey) % gallery.length];
}

function enrichPetDetails(pet) {
  const nameKey = String(pet?.name || "").trim().toUpperCase();
  const speciesKey = String(pet?.species || pet?.petType || "")
    .trim()
    .toUpperCase();
  const fallback =
    NAME_DEFAULTS[nameKey] ||
    SPECIES_DEFAULTS[speciesKey] ||
    SPECIES_DEFAULTS.DOG;

  const hasAge =
    pet?.age !== null &&
    pet?.age !== undefined &&
    String(pet.age).trim() !== "";
  const rawLocation = pet?.location || pet?.city || pet?.area || "";
  const hasLocation =
    typeof rawLocation === "string" && rawLocation.trim().length > 0;
  const rawVaccination =
    pet?.vaccinationNotes || pet?.vaccinations || pet?.vaccineStatus || "";
  const hasVaccination =
    typeof rawVaccination === "string" && rawVaccination.trim().length > 0;
  const rawHealth = pet?.healthNotes || pet?.medicalNotes || "";
  const hasHealth = typeof rawHealth === "string" && rawHealth.trim().length > 0;

  return {
    ...pet,
    age: hasAge ? pet.age : fallback.age,
    location: hasLocation ? rawLocation.trim() : fallback.location,
    vaccinationNotes: hasVaccination
      ? rawVaccination.trim()
      : fallback.vaccinationNotes,
    healthNotes: hasHealth ? rawHealth.trim() : fallback.healthNotes,
    photoUrl: getUniquePetPhoto(pet),
  };
}

function buildCatalogList(apiList = []) {
  const existingNames = new Set(
    apiList.map((p) => String(p.name || "").trim().toLowerCase())
  );

  return [
    ...apiList.map((p) => enrichPetDetails(p)),
    ...EXTRA_COMPANIONS
      .filter((s) => !existingNames.has(s.name.toLowerCase()))
      .map((s) => enrichPetDetails(s)),
  ];
}

export default function BrowsePetsPage({
  onBackHome,
  onNavigateLogin,
  onNavigateRegister,
  onApplyPet,
}) {
  const [pets, setPets] = useState(() => buildCatalogList([]));
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [searchQuery, setSearchQuery] = useState("");
  const [speciesFilter, setSpeciesFilter] = useState("ALL");
  const [genderFilter, setGenderFilter] = useState("ALL");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [selectedPet, setSelectedPet] = useState(null);

  const [fullViewMap, setFullViewMap] = useState({});
  const [modalFullView, setModalFullView] = useState(true);

  const toggleCardView = (key) => {
    setFullViewMap((prev) => ({
      ...prev,
      [key]: prev[key] === false ? true : false,
    }));
  };

  useEffect(() => {
    let active = true;
    async function loadPets() {
      setLoading(true);
      setError("");
      try {
        const res = await petsAPI.list();
        if (!active) return;
        const apiList = Array.isArray(res.data)
          ? res.data
          : res.data?.content || [];
        setPets(buildCatalogList(apiList));
      } catch (err) {
        if (active) {
          setError(
            getApiErrorMessage(err, "Unable to load pets from the catalog.")
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    }
    loadPets();
    return () => {
      active = false;
    };
  }, []);

  const speciesOptions = useMemo(() => {
    const preferredOrder = ["DOG", "CAT", "RABBIT", "BIRD", "MOUSE"];
    const set = new Set([
      ...preferredOrder,
      ...pets.map((p) => String(p.species || "").toUpperCase()).filter(Boolean),
    ]);
    const ordered = [
      ...preferredOrder.filter((sp) => set.has(sp)),
      ...Array.from(set).filter((sp) => !preferredOrder.includes(sp)),
    ];
    return ["ALL", ...ordered];
  }, [pets]);

  const filteredPets = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return pets.filter((pet) => {
      const status = String(
        pet.status || pet.adoptionStatus || "AVAILABLE"
      ).toUpperCase();
      const species = String(pet.species || "").toUpperCase();
      const gender = String(pet.gender || "").toUpperCase();

      if (speciesFilter !== "ALL" && species !== speciesFilter) return false;
      if (genderFilter !== "ALL" && gender !== genderFilter) return false;
      if (statusFilter !== "ALL" && status !== statusFilter) return false;

      if (!q) return true;
      return [
        pet.name,
        pet.breed,
        pet.species,
        pet.location,
        pet.shelterName,
      ]
        .filter(Boolean)
        .some((val) => String(val).toLowerCase().includes(q));
    });
  }, [pets, searchQuery, speciesFilter, genderFilter, statusFilter]);

  const clearFilters = () => {
    setSearchQuery("");
    setSpeciesFilter("ALL");
    setGenderFilter("ALL");
    setStatusFilter("ALL");
  };

  return (
    <div className="min-h-screen bg-[#F4F7FC] text-[#1E293B]">
      {/* Top Bar */}
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur-xs">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onBackHome}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-[#172554] hover:bg-slate-50 transition-colors"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Home</span>
            </button>
            <div className="flex items-center gap-2 font-bold text-[#172554] text-base">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#2563EB] text-white">
                <Heart className="h-4 w-4 fill-current" />
              </span>
              <span>PawConnect</span>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={onNavigateLogin}
              className="rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs sm:text-sm font-medium text-[#172554] hover:bg-slate-50"
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={onNavigateRegister}
              className="pc-btn-primary px-4 py-2 text-xs sm:text-sm"
            >
              Get Started
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 space-y-8">
        {/* Editorial Header */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="space-y-2 max-w-2xl">
            <div className="inline-flex items-center gap-1.5 rounded-full bg-[#EFF6FF] px-3 py-1 text-xs font-semibold text-[#2563EB]">
              <Sparkles className="h-3.5 w-3.5" />
              <span>Companion Directory</span>
            </div>
            <h1 className="text-2xl font-bold text-[#172554] sm:text-3xl">
              Find Your Next Companion
            </h1>
            <p className="text-sm text-[#64748B]">
              Explore adoptable dogs, cats, rabbits, birds, and mice across
              partner shelters. Toggle between full face view and cropped view on
              any pet card.
            </p>
          </div>

          <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-[#F4F7FC] px-4 py-3 self-start lg:self-auto">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-[#64748B]">
                Matching Pets
              </p>
              <p className="text-2xl font-bold text-[#172554]">
                {filteredPets.length}
                <span className="text-xs font-normal text-[#64748B]">
                  {" "}
                  / {pets.length}
                </span>
              </p>
            </div>
          </div>
        </div>

        {/* Search & Filters */}
        <div className="pc-card p-4 sm:p-5 space-y-4">
          <div className="grid grid-cols-1 gap-3 md:grid-cols-12 items-center">
            <div className="relative md:col-span-5">
              <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by name, breed, or location..."
                className="pc-input pl-9"
              />
            </div>

            <div className="md:col-span-2">
              <select
                value={speciesFilter}
                onChange={(e) => setSpeciesFilter(e.target.value)}
                aria-label="Filter by species"
                className="pc-input"
              >
                {speciesOptions.map((sp) => (
                  <option key={sp} value={sp}>
                    {sp === "ALL" ? "All Species" : sp}
                  </option>
                ))}
              </select>
            </div>

            <div className="md:col-span-2">
              <select
                value={genderFilter}
                onChange={(e) => setGenderFilter(e.target.value)}
                aria-label="Filter by gender"
                className="pc-input"
              >
                <option value="ALL">All Genders</option>
                <option value="MALE">Male</option>
                <option value="FEMALE">Female</option>
              </select>
            </div>

            <div className="md:col-span-2">
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                aria-label="Filter by availability"
                className="pc-input"
              >
                <option value="ALL">All Statuses</option>
                <option value="AVAILABLE">Available</option>
                <option value="ADOPTED">Adopted</option>
              </select>
            </div>

            <div className="md:col-span-1 flex justify-end">
              <button
                type="button"
                onClick={clearFilters}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-2 text-xs font-medium text-slate-600 hover:bg-slate-50 w-full justify-center"
              >
                <Filter className="h-3.5 w-3.5" />
                <span>Reset</span>
              </button>
            </div>
          </div>
        </div>

        {/* Content */}
        {loading ? (
          <LoadingSpinner label="Fetching pets from PawConnect..." />
        ) : error ? (
          <EmptyState
            title="Could not load pet directory"
            description={error}
            actionLabel="Try Again"
            onAction={() => window.location.reload()}
          />
        ) : filteredPets.length === 0 ? (
          <EmptyState
            title="No matching companions found"
            description="Try clearing or adjusting your search query and filters."
            actionLabel="Clear Filters"
            onAction={clearFilters}
          />
        ) : (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filteredPets.map((pet, idx) => {
              const cardKey = pet.id || `${pet.name}-${idx}`;
              const isFullView = fullViewMap[cardKey] !== false;
              const statusVal =
                pet.status || pet.adoptionStatus || "AVAILABLE";
              const photo = getUniquePetPhoto(pet);
              const spKey = String(pet.species || "DEFAULT").toUpperCase();
              const spGallery = SPECIES_GALLERIES[spKey] || [
                SPECIES_GALLERIES.DEFAULT,
              ];
              const fallbackPhoto = spGallery[(idx + 1) % spGallery.length];

              return (
                <article
                  key={cardKey}
                  className="pc-card overflow-hidden flex flex-col justify-between transition-all hover:border-blue-300 hover:shadow-md"
                >
                  <div>
                    <div
                      className={`relative h-64 w-full overflow-hidden ${
                        isFullView
                          ? "bg-slate-100 flex items-center justify-center p-2"
                          : "bg-slate-100"
                      }`}
                    >
                      <img
                        src={photo}
                        alt={pet.name || "Companion"}
                        onError={(e) => {
                          e.currentTarget.onerror = null;
                          e.currentTarget.src = fallbackPhoto;
                        }}
                        className={
                          isFullView
                            ? "h-full w-full object-contain rounded-lg transition-all duration-300"
                            : "h-full w-full object-cover object-top transition-all duration-300"
                        }
                      />

                      <span className="absolute top-3 left-3 rounded-full bg-slate-900/75 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wide text-white backdrop-blur-xs">
                        {pet.species || "Companion"}
                      </span>

                      <div className="absolute top-3 right-3 flex items-center gap-1.5">
                        <StatusBadge status={statusVal} />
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

                    <div className="p-5 space-y-2.5">
                      <div className="flex items-baseline justify-between gap-2">
                        <h2 className="text-lg font-bold text-[#172554]">
                          {pet.name}
                        </h2>
                        <span className="rounded-md bg-[#EFF6FF] px-2 py-0.5 text-xs font-semibold text-[#2563EB]">
                          {pet.breed || "Mixed Breed"}
                        </span>
                      </div>

                      <p className="text-xs text-[#64748B]">
                        {pet.age != null ? `${pet.age} yrs` : "2 yrs"} •{" "}
                        {pet.gender || "—"}
                        {pet.shelterName ? ` • ${pet.shelterName}` : ""}
                      </p>

                      {pet.location && (
                        <p className="flex items-center gap-1.5 text-xs text-slate-600 pt-1">
                          <MapPin className="h-3.5 w-3.5 text-[#2563EB] shrink-0" />
                          <span>{pet.location}</span>
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="border-t border-slate-100 bg-slate-50/70 px-5 py-3.5 flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setModalFullView(isFullView);
                        setSelectedPet(pet);
                      }}
                      className="rounded-lg border border-slate-300 bg-white px-3.5 py-1.5 text-xs font-semibold text-[#172554] hover:bg-slate-50"
                    >
                      View Details
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        if (typeof onApplyPet === "function") {
                          onApplyPet(pet);
                        } else {
                          onNavigateLogin?.();
                        }
                      }}
                      className="pc-btn-primary px-3.5 py-1.5 text-xs"
                    >
                      Adopt Now
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </main>

      {/* Pet Details Modal */}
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
                className={`h-64 w-full overflow-hidden rounded-xl bg-slate-100 ${
                  modalFullView ? "flex items-center justify-center p-2" : ""
                }`}
              >
                <img
                  src={getUniquePetPhoto(selectedPet)}
                  alt={selectedPet.name || "Companion"}
                  onError={(e) => {
                    e.currentTarget.onerror = null;
                    e.currentTarget.src = SPECIES_GALLERIES.DEFAULT;
                  }}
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
                <p className="font-semibold text-[#172554]">
                  {selectedPet.age ?? 2} yrs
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
                  {selectedPet.location || "Chennai"}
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

            {(selectedPet.vaccinationNotes || selectedPet.healthNotes) && (
              <div className="rounded-xl border border-slate-200 p-3.5 text-xs space-y-1">
                {selectedPet.vaccinationNotes && (
                  <p>
                    <strong className="text-[#172554]">Vaccinations:</strong>{" "}
                    {selectedPet.vaccinationNotes}
                  </p>
                )}
                {selectedPet.healthNotes && (
                  <p>
                    <strong className="text-[#172554]">Health Notes:</strong>{" "}
                    {selectedPet.healthNotes}
                  </p>
                )}
              </div>
            )}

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
                  const pet = selectedPet;
                  setSelectedPet(null);
                  if (typeof onApplyPet === "function") {
                    onApplyPet(pet);
                  } else {
                    onNavigateLogin?.();
                  }
                }}
                className="pc-btn-primary px-4 py-2 text-xs"
              >
                Apply to Adopt
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}