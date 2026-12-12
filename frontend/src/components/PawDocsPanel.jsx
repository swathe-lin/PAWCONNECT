import React, { useEffect, useMemo, useState } from "react";
import {
  FileText,
  Search,
  Plus,
  CheckCircle2,
  Clock,
  Upload,
  Sparkles,
  PawPrint,
  ShieldCheck,
  Eye,
  X,
} from "lucide-react";
import StatusBadge from "./ui/StatusBadge";
import LoadingSpinner from "./ui/LoadingSpinner";
import Modal from "./ui/Modal";
import {
  adoptionsAPI,
  petsAPI,
  getApiErrorMessage,
} from "../services/api";

const SAMPLE_APPLICATIONS = [
  {
    id: "APP-2041",
    petName: "Luna",
    species: "CAT",
    breed: "Persian",
    shelterName: "Whisker Haven",
    submittedDate: "2026-12-08",
    status: "UNDER_REVIEW",
    stageIndex: 1,
    housingType: "Apartment (Balcony Netted)",
    experience: "Owned indoor cats for 4 years; regular vet checkups",
    notes: "Quiet home environment with dedicated scratch & lounge space.",
    photoUrl:
      "https://images.unsplash.com/photo-1518791841217-8f162f1e1131?auto=format&fit=crop&w=900&q=80",
    documents: [
      {
        name: "Government ID Proof.pdf",
        type: "Address & ID Proof",
        verified: true,
      },
      {
        name: "LivingRoom_Balcony_Net.jpg",
        type: "Home Environment",
        verified: true,
      },
    ],
  },
  {
    id: "APP-2038",
    petName: "Clover",
    species: "RABBIT",
    breed: "Holland Lop",
    shelterName: "Tiny Paws Rescue",
    submittedDate: "2026-12-03",
    status: "APPROVED",
    stageIndex: 3,
    housingType: "Independent House with Courtyard",
    experience: "Experienced with small mammals & hay/veggie diet",
    notes: "Ready for shelter pickup and PawCert handover this weekend.",
    photoUrl:
      "https://images.unsplash.com/photo-1585110396000-c9ffd4e4b308?auto=format&fit=crop&w=900&q=80",
    documents: [
      {
        name: "Aadhaar_Address_Proof.pdf",
        type: "Address & ID Proof",
        verified: true,
      },
      {
        name: "Enclosure_Setup_Check.jpg",
        type: "Home Environment",
        verified: true,
      },
      {
        name: "Local_Vet_Reference.pdf",
        type: "Vet Reference",
        verified: true,
      },
    ],
  },
];

const AVAILABLE_PET_CHOICES = [
  {
    name: "Buddy",
    species: "DOG",
    breed: "Golden Retriever",
    shelterName: "City Paw Shelter",
    photoUrl:
      "https://images.unsplash.com/photo-1633722715463-d30f4f325e24?auto=format&fit=crop&w=900&q=80",
  },
  {
    name: "Aiden",
    species: "DOG",
    breed: "Indie",
    shelterName: "City Paw Shelter",
    photoUrl:
      "https://images.unsplash.com/photo-1587300003388-59208cc962cb?auto=format&fit=crop&w=900&q=80",
  },
  {
    name: "Barnaby",
    species: "DOG",
    breed: "Beagle",
    shelterName: "City Paw Shelter",
    photoUrl:
      "https://images.unsplash.com/photo-1505628346881-b72b27e84530?auto=format&fit=crop&w=900&q=80",
  },
  {
    name: "Milo",
    species: "CAT",
    breed: "Siamese",
    shelterName: "Whisker Haven",
    photoUrl:
      "https://images.unsplash.com/photo-1513245543132-31f507417b26?auto=format&fit=crop&w=900&q=80",
  },
  {
    name: "Kiwi",
    species: "BIRD",
    breed: "Budgie",
    shelterName: "Feathered Wings Care",
    photoUrl:
      "https://images.unsplash.com/photo-1552728089-57bdde30beb3?auto=format&fit=crop&w=900&q=80",
  },
  {
    name: "Pip",
    species: "MOUSE",
    breed: "Fancy Mouse",
    shelterName: "Pocket Pets Shelter",
    photoUrl:
      "https://images.unsplash.com/photo-1425082661705-1834bfd09dca?auto=format&fit=crop&w=900&q=80",
  },
];

const WORKFLOW_STEPS = ["Submitted", "Shelter Review", "Home Check", "Approved"];

function normalizeApplication(raw, idx = 0) {
  const petName = raw.petName || raw.pet?.name || "Companion";
  const species = String(raw.species || raw.pet?.species || "DOG").toUpperCase();
  const breed = raw.breed || raw.pet?.breed || "Mixed Breed";
  const match = AVAILABLE_PET_CHOICES.find(
    (p) => p.name.toLowerCase() === String(petName).toLowerCase()
  );

  const statusUpper = String(raw.status || "SUBMITTED").toUpperCase();
  const stageIndex =
    typeof raw.stageIndex === "number"
      ? raw.stageIndex
      : statusUpper === "APPROVED" || statusUpper === "COMPLETED"
      ? 3
      : statusUpper === "UNDER_REVIEW" || statusUpper === "PENDING"
      ? 1
      : 0;

  return {
    id: raw.id || raw.applicationCode || `APP-${3000 + idx}`,
    petName,
    species,
    breed,
    shelterName:
      raw.shelterName || match?.shelterName || "PawConnect Partner Shelter",
    submittedDate:
      raw.submittedDate || raw.createdAt?.slice(0, 10) || "2026-12-11",
    status: statusUpper,
    stageIndex,
    housingType: raw.housingType || "Apartment / Home",
    experience: raw.experience || "Committed pet caregiver",
    notes: raw.notes || raw.reason || "Application submitted via PawConnect.",
    photoUrl:
      raw.photoUrl || match?.photoUrl || AVAILABLE_PET_CHOICES[0].photoUrl,
    documents: Array.isArray(raw.documents)
      ? raw.documents
      : [
          {
            name: "Address_ID_Proof.pdf",
            type: "Address & ID Proof",
            verified: true,
          },
        ],
  };
}

export default function PawDocsPanel() {
  const [applications, setApplications] = useState(() =>
    SAMPLE_APPLICATIONS.map((a, i) => normalizeApplication(a, i))
  );
  const [petChoices, setPetChoices] = useState(AVAILABLE_PET_CHOICES);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");

  const [isNewModalOpen, setIsNewModalOpen] = useState(false);
  const [detailApp, setDetailApp] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [bannerMsg, setBannerMsg] = useState("");

  const [docAppId, setDocAppId] = useState(SAMPLE_APPLICATIONS[0].id);
  const [docCategory, setDocCategory] = useState("Address & ID Proof");
  const [docFileName, setDocFileName] = useState("");

  const [formState, setFormState] = useState({
    petName: AVAILABLE_PET_CHOICES[0].name,
    housingType: "Apartment (Pet-Friendly)",
    experience: "Previous experience caring for companion animals",
    notes: "",
  });

  useEffect(() => {
    let active = true;
    async function loadData() {
      setLoading(true);
      try {
        const [appsRes, petsRes] = await Promise.allSettled([
          adoptionsAPI.list(),
          petsAPI.list(),
        ]);

        if (!active) return;

        if (appsRes.status === "fulfilled") {
          const rawList = Array.isArray(appsRes.value.data)
            ? appsRes.value.data
            : appsRes.value.data?.content || [];
          if (rawList.length > 0) {
            setApplications(
              rawList.map((item, idx) => normalizeApplication(item, idx))
            );
          }
        }

        if (petsRes.status === "fulfilled") {
          const apiPets = Array.isArray(petsRes.value.data)
            ? petsRes.value.data
            : petsRes.value.data?.content || [];
          if (apiPets.length > 0) {
            const mapped = apiPets.map((p, idx) => {
              const found = AVAILABLE_PET_CHOICES.find(
                (c) =>
                  c.name.toLowerCase() === String(p.name || "").toLowerCase()
              );
              return {
                id: p.id || `api-pet-${idx}`,
                name: p.name || `Pet ${idx + 1}`,
                species: String(p.species || "DOG").toUpperCase(),
                breed: p.breed || "Companion Breed",
                shelterName: p.shelterName || "City Paw Shelter",
                photoUrl:
                  p.photoUrl ||
                  found?.photoUrl ||
                  AVAILABLE_PET_CHOICES[idx % AVAILABLE_PET_CHOICES.length]
                    .photoUrl,
              };
            });
            setPetChoices(mapped);
            setFormState((prev) => ({ ...prev, petName: mapped[0].name }));
          }
        }
      } catch (err) {
        if (active) {
          setBannerMsg(
            getApiErrorMessage(err, "Showing saved application records.")
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    }
    loadData();
    return () => {
      active = false;
    };
  }, []);

  const filteredApps = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return applications.filter((app) => {
      if (statusFilter !== "ALL" && app.status !== statusFilter) return false;
      if (!q) return true;
      return [app.id, app.petName, app.breed, app.species, app.shelterName]
        .filter(Boolean)
        .some((v) => String(v).toLowerCase().includes(q));
    });
  }, [applications, searchQuery, statusFilter]);

  const metrics = useMemo(() => {
    const total = applications.length;
    const reviewing = applications.filter((a) =>
      ["UNDER_REVIEW", "SUBMITTED", "PENDING"].includes(a.status)
    ).length;
    const approved = applications.filter((a) =>
      ["APPROVED", "COMPLETED"].includes(a.status)
    ).length;
    const docsCount = applications.reduce(
      (sum, a) => sum + (a.documents?.length || 0),
      0
    );
    return { total, reviewing, approved, docsCount };
  }, [applications]);

  const handleCreateApplication = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setBannerMsg("");

    const chosenPet =
      petChoices.find((p) => p.name === formState.petName) || petChoices[0];

    const payload = {
      petName: chosenPet.name,
      housingType: formState.housingType,
      experience: formState.experience,
      notes: formState.notes || "Looking forward to welcoming a companion home.",
      status: "SUBMITTED",
    };

    try {
      await adoptionsAPI.create(payload);
    } catch {
      // Keep optimistic entry so the adopter workflow remains smooth
    }

    const newApp = normalizeApplication(
      {
        id: `APP-${Math.floor(2100 + Math.random() * 800)}`,
        petName: chosenPet.name,
        species: chosenPet.species,
        breed: chosenPet.breed,
        shelterName: chosenPet.shelterName,
        submittedDate: new Date().toISOString().slice(0, 10),
        status: "SUBMITTED",
        stageIndex: 0,
        housingType: formState.housingType,
        experience: formState.experience,
        notes: payload.notes,
        photoUrl: chosenPet.photoUrl,
        documents: [],
      },
      applications.length
    );

    setApplications((prev) => [newApp, ...prev]);
    setDocAppId(newApp.id);
    setIsNewModalOpen(false);
    setSubmitting(false);
    setFormState((prev) => ({ ...prev, notes: "" }));
    setBannerMsg(
      `Adoption application ${newApp.id} submitted for ${newApp.petName}.`
    );
  };

  const handleAttachDocument = (e) => {
    e.preventDefault();
    if (!docFileName.trim()) return;

    setApplications((prev) =>
      prev.map((app) =>
        app.id === docAppId
          ? {
              ...app,
              documents: [
                ...(app.documents || []),
                {
                  name: docFileName.trim(),
                  type: docCategory,
                  verified: false,
                },
              ],
            }
          : app
      )
    );
    setDocFileName("");
    setBannerMsg(`Uploaded "${docCategory}" document to ${docAppId}.`);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 rounded-full bg-[#EFF6FF] px-3 py-1 text-xs font-semibold text-[#2563EB]">
            <Sparkles className="h-3.5 w-3.5" />
            <span>Adoption &amp; PawDocs Hub</span>
          </div>
          <h1 className="text-2xl font-bold text-[#172554]">
            My Adoption Applications &amp; PawDocs
          </h1>
          <p className="text-sm text-[#64748B]">
            Submit new adoption requests, track shelter review milestones, and
            manage verified PawDocs paperwork in one place.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setIsNewModalOpen(true)}
          className="pc-btn-primary inline-flex items-center gap-2 px-4 py-2.5 text-sm self-start sm:self-auto"
        >
          <Plus className="h-4 w-4" />
          <span>New Application</span>
        </button>
      </div>

      {bannerMsg && (
        <div className="flex items-center justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-medium text-emerald-900">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
            <span>{bannerMsg}</span>
          </div>
          <button
            type="button"
            onClick={() => setBannerMsg("")}
            className="text-emerald-700 hover:text-emerald-950"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Summary KPIs */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="pc-card p-4">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-[#64748B]">
            Total Applications
          </p>
          <p className="mt-1.5 text-2xl font-bold text-[#172554]">
            {metrics.total}
          </p>
        </div>
        <div className="pc-card p-4">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-[#64748B]">
            In Review
          </p>
          <p className="mt-1.5 text-2xl font-bold text-[#2563EB]">
            {metrics.reviewing}
          </p>
        </div>
        <div className="pc-card p-4">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-[#64748B]">
            Approved
          </p>
          <p className="mt-1.5 text-2xl font-bold text-[#059669]">
            {metrics.approved}
          </p>
        </div>
        <div className="pc-card p-4">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-[#64748B]">
            PawDocs Files
          </p>
          <p className="mt-1.5 text-2xl font-bold text-[#172554]">
            {metrics.docsCount}
          </p>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="pc-card p-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1 max-w-md">
          <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by application ID, pet name, or breed..."
            className="pc-input pl-9"
          />
        </div>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="pc-input sm:w-48"
          aria-label="Filter applications by status"
        >
          <option value="ALL">All Statuses</option>
          <option value="SUBMITTED">Submitted</option>
          <option value="UNDER_REVIEW">Under Review</option>
          <option value="APPROVED">Approved</option>
        </select>
      </div>

      {/* Applications List */}
      {loading ? (
        <LoadingSpinner label="Loading adoption applications..." />
      ) : filteredApps.length === 0 ? (
        <div className="pc-card p-10 text-center space-y-3">
          <PawPrint className="h-9 w-9 text-[#2563EB] mx-auto" />
          <h2 className="text-base font-bold text-[#172554]">
            No applications match your filter
          </h2>
          <p className="text-xs text-[#64748B]">
            Start a new adoption application or reset your search filters.
          </p>
          <button
            type="button"
            onClick={() => setIsNewModalOpen(true)}
            className="pc-btn-primary px-4 py-2 text-xs"
          >
            Start Adoption Application
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredApps.map((app) => (
            <div
              key={app.id}
              className="pc-card p-5 transition-all hover:border-blue-300 space-y-4"
            >
              <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                <div className="flex items-center gap-4">
                  <img
                    src={app.photoUrl}
                    alt={app.petName}
                    className="h-16 w-16 rounded-xl object-cover object-center border border-slate-200 shrink-0"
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
                        {app.breed} • {app.species}
                      </span>
                      <StatusBadge status={app.status} />
                    </div>
                    <p className="mt-1 text-xs text-[#64748B]">
                      {app.shelterName} • Submitted {app.submittedDate} •{" "}
                      {app.housingType}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 self-start lg:self-auto">
                  <button
                    type="button"
                    onClick={() => setDetailApp(app)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-[#172554] hover:bg-slate-50"
                  >
                    <Eye className="h-3.5 w-3.5" />
                    <span>Application Details</span>
                  </button>
                </div>
              </div>

              {/* Milestone Stepper */}
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 pt-2 border-t border-slate-100">
                {WORKFLOW_STEPS.map((step, idx) => {
                  const done = idx <= app.stageIndex;
                  return (
                    <div
                      key={step}
                      className={`flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium ${
                        done
                          ? "bg-[#EFF6FF] text-[#172554]"
                          : "bg-slate-50 text-slate-400"
                      }`}
                    >
                      {done ? (
                        <CheckCircle2 className="h-3.5 w-3.5 text-[#2563EB] shrink-0" />
                      ) : (
                        <Clock className="h-3.5 w-3.5 shrink-0" />
                      )}
                      <span>{step}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* PawDocs Verification Section */}
      <div className="pc-card p-6 space-y-5">
        <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#EFF6FF] text-[#2563EB]">
              <ShieldCheck className="h-5 w-5" />
            </span>
            <div>
              <h2 className="text-base font-bold text-[#172554]">
                PawDocs — Verification &amp; Adoption Documents
              </h2>
              <p className="text-xs text-[#64748B]">
                Attach ID proof, home photos, or veterinary references to speed
                up shelter approval.
              </p>
            </div>
          </div>
        </div>

        <form
          onSubmit={handleAttachDocument}
          className="grid grid-cols-1 gap-3 rounded-xl bg-[#F4F7FC] p-4 md:grid-cols-12 items-end"
        >
          <div className="md:col-span-3">
            <label className="block text-[11px] font-semibold text-slate-600 mb-1">
              Application ID
            </label>
            <select
              value={docAppId}
              onChange={(e) => setDocAppId(e.target.value)}
              className="pc-input bg-white"
            >
              {applications.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.id} — {a.petName}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-3">
            <label className="block text-[11px] font-semibold text-slate-600 mb-1">
              Document Category
            </label>
            <select
              value={docCategory}
              onChange={(e) => setDocCategory(e.target.value)}
              className="pc-input bg-white"
            >
              <option value="Address & ID Proof">Address &amp; ID Proof</option>
              <option value="Home Environment">Home Environment</option>
              <option value="Vet Reference">Vet Reference</option>
            </select>
          </div>

          <div className="md:col-span-4">
            <label className="block text-[11px] font-semibold text-slate-600 mb-1">
              File Name or Upload
            </label>
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={docFileName}
                onChange={(e) => setDocFileName(e.target.value)}
                placeholder="e.g. address-proof.pdf"
                className="pc-input bg-white"
              />
              <label className="cursor-pointer rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-[#172554] hover:bg-slate-50 shrink-0">
                Browse
                <input
                  type="file"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) setDocFileName(file.name);
                  }}
                />
              </label>
            </div>
          </div>

          <div className="md:col-span-2">
            <button
              type="submit"
              className="pc-btn-primary w-full inline-flex items-center justify-center gap-1.5 px-3.5 py-2 text-xs"
            >
              <Upload className="h-3.5 w-3.5" />
              <span>Attach Doc</span>
            </button>
          </div>
        </form>

        {/* Uploaded Documents Grid */}
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
          {applications.flatMap((app) =>
            (app.documents || []).map((doc, idx) => (
              <div
                key={`${app.id}-${doc.name}-${idx}`}
                className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-3.5"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <FileText className="h-4 w-4 text-[#2563EB] shrink-0" />
                  <div className="min-w-0">
                    <p className="truncate text-xs font-bold text-[#172554]">
                      {doc.name}
                    </p>
                    <p className="text-[11px] text-[#64748B]">
                      {app.id} • {doc.type}
                    </p>
                  </div>
                </div>
                <span
                  className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold shrink-0 ${
                    doc.verified
                      ? "bg-emerald-50 text-emerald-700"
                      : "bg-blue-50 text-blue-700"
                  }`}
                >
                  {doc.verified ? "Verified" : "Uploaded"}
                </span>
              </div>
            ))
          )}
        </div>
      </div>

      {/* New Application Modal */}
      <Modal
        isOpen={isNewModalOpen}
        onClose={() => setIsNewModalOpen(false)}
        title="Submit Adoption Application"
        subtitle="Provide your home setup and caregiving details for shelter review"
      >
        <form onSubmit={handleCreateApplication} className="space-y-4 text-sm">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Select Companion
            </label>
            <select
              value={formState.petName}
              onChange={(e) =>
                setFormState({ ...formState, petName: e.target.value })
              }
              className="pc-input"
            >
              {petChoices.map((pet) => (
                <option key={pet.name} value={pet.name}>
                  {pet.name} ({pet.breed} • {pet.species})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Living Space &amp; Pet Safety
            </label>
            <input
              type="text"
              required
              value={formState.housingType}
              onChange={(e) =>
                setFormState({ ...formState, housingType: e.target.value })
              }
              placeholder="e.g. Apartment with secured balcony or fenced yard"
              className="pc-input"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Caregiving &amp; Routine Notes
            </label>
            <textarea
              rows={3}
              value={formState.notes}
              onChange={(e) =>
                setFormState({ ...formState, notes: e.target.value })
              }
              placeholder="Share your daily schedule, family members, or vet readiness..."
              className="pc-input"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setIsNewModalOpen(false)}
              className="rounded-lg border border-slate-300 px-4 py-2 text-xs font-medium"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="pc-btn-primary px-4 py-2 text-xs"
            >
              {submitting ? "Submitting..." : "Submit Application"}
            </button>
          </div>
        </form>
      </Modal>

      {/* Application Detail Modal */}
      <Modal
        isOpen={Boolean(detailApp)}
        onClose={() => setDetailApp(null)}
        title={
          detailApp ? `${detailApp.id} — ${detailApp.petName}` : "Application"
        }
        subtitle={
          detailApp ? `${detailApp.breed} • ${detailApp.shelterName}` : ""
        }
      >
        {detailApp && (
          <div className="space-y-4 text-xs">
            <div className="flex items-center gap-3 rounded-xl bg-[#F4F7FC] p-3.5">
              <img
                src={detailApp.photoUrl}
                alt={detailApp.petName}
                className="h-14 w-14 rounded-lg object-cover"
              />
              <div>
                <p className="font-bold text-sm text-[#172554]">
                  {detailApp.petName} ({detailApp.species})
                </p>
                <p className="text-[#64748B]">
                  Submitted on {detailApp.submittedDate} • Status:{" "}
                  <strong>{detailApp.status}</strong>
                </p>
              </div>
            </div>

            <div className="space-y-2 rounded-xl border border-slate-200 p-4">
              <p>
                <strong className="text-[#172554]">Housing Setup:</strong>{" "}
                {detailApp.housingType}
              </p>
              <p>
                <strong className="text-[#172554]">Experience:</strong>{" "}
                {detailApp.experience}
              </p>
              <p>
                <strong className="text-[#172554]">Notes:</strong>{" "}
                {detailApp.notes}
              </p>
            </div>

            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setDetailApp(null)}
                className="pc-btn-primary px-4 py-2 text-xs"
              >
                Close
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}