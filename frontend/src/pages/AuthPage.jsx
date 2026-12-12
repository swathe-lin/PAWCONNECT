import React, { useEffect, useState } from "react";
import {
  Heart,
  ArrowLeft,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  Eye,
  EyeOff,
} from "lucide-react";
import { authAPI, getApiErrorMessage } from "../services/api";

const AUTH_IMAGE =
  "https://images.unsplash.com/photo-1601758228041-f3b2795255f1?auto=format&fit=crop&w=1200&q=80";

const ROLES = [
  {
    value: "ADOPTER",
    label: "Pet Adopter / Owner",
    hint: "Browse pets, submit adoption applications, track wellness & reminders",
  },
  {
    value: "SHELTER",
    label: "Shelter / NGO",
    hint: "Manage pets, review applications, verify PawDocs, coordinate rescues",
  },
  {
    value: "VOLUNTEER",
    label: "Rescue Volunteer",
    hint: "Accept rescue tasks, update progress milestones, upload evidence",
  },
  {
    value: "VET",
    label: "Veterinarian",
    hint: "Manage appointments, medical records, prescriptions & health certs",
  },
];

function normalizeAuthResponse(data, fallbackRole, fallbackEmail, fallbackName) {
  const payload = data?.data || data || {};
  const token =
    payload.token ||
    payload.accessToken ||
    payload.jwt ||
    data?.token ||
    data?.accessToken ||
    "";

  const nestedUser =
    payload.user && typeof payload.user === "object" ? payload.user : payload;

  const rawRole =
    nestedUser.role ||
    nestedUser.userRole ||
    payload.role ||
    fallbackRole ||
    "ADOPTER";

  const normalizedRole = String(rawRole)
    .replace(/^ROLE_/i, "")
    .toUpperCase();

  return {
    token,
    user: {
      ...nestedUser,
      id: nestedUser.id ?? payload.id ?? Date.now(),
      email: nestedUser.email || fallbackEmail,
      fullName:
        nestedUser.fullName ||
        nestedUser.name ||
        nestedUser.username ||
        fallbackName ||
        fallbackEmail?.split("@")[0] ||
        "PawConnect Member",
      role: normalizedRole,
    },
  };
}

export default function AuthPage({
  initialMode = "login",
  onBackHome,
  onAuthSuccess,
}) {
  const [mode, setMode] = useState(
    initialMode === "register" ? "register" : "login"
  );
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState(null);

  // Login state
  const [loginForm, setLoginForm] = useState({
    email: "",
    password: "",
  });

  // Register state
  const [registerForm, setRegisterForm] = useState({
    fullName: "",
    email: "",
    password: "",
    phone: "",
    role: "ADOPTER",
    organizationName: "",
    registrationNumber: "",
    availability: "Available — Weekdays & Weekends",
    area: "",
    qualification: "",
    clinicName: "",
  });

  useEffect(() => {
    setMode(initialMode === "register" ? "register" : "login");
    setFeedback(null);
  }, [initialMode]);

  const handleSwitchMode = (nextMode) => {
    setMode(nextMode);
    setFeedback(null);
  };

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    setFeedback(null);

    if (!loginForm.email.trim() || !loginForm.password.trim()) {
      setFeedback({
        type: "error",
        text: "Please enter both your email address and password.",
      });
      return;
    }

    setSubmitting(true);
    try {
      const res = await authAPI.login({
        email: loginForm.email.trim(),
        username: loginForm.email.trim(),
        password: loginForm.password,
      });

      const { token, user } = normalizeAuthResponse(
        res.data,
        "ADOPTER",
        loginForm.email.trim(),
        ""
      );

      if (token) {
        localStorage.setItem("pawconnect_token", token);
      }
      localStorage.setItem("pawconnect_user", JSON.stringify(user));

      setFeedback({
        type: "success",
        text: `Signed in as ${user.fullName} (${user.role}).`,
      });

      onAuthSuccess?.(user);
    } catch (err) {
      setFeedback({
        type: "error",
        text: getApiErrorMessage(
          err,
          "Sign in failed. Please check your credentials and try again."
        ),
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleRegisterSubmit = async (e) => {
    e.preventDefault();
    setFeedback(null);

    if (
      !registerForm.fullName.trim() ||
      !registerForm.email.trim() ||
      !registerForm.password.trim()
    ) {
      setFeedback({
        type: "error",
        text: "Please complete your full name, email address, and password.",
      });
      return;
    }

    const payload = {
      fullName: registerForm.fullName.trim(),
      name: registerForm.fullName.trim(),
      email: registerForm.email.trim(),
      password: registerForm.password,
      phone: registerForm.phone.trim(),
      role: registerForm.role,
      ...(registerForm.role === "SHELTER"
        ? {
            organizationName: registerForm.organizationName.trim(),
            registrationNumber: registerForm.registrationNumber.trim(),
          }
        : {}),
      ...(registerForm.role === "VOLUNTEER"
        ? {
            availability: registerForm.availability.trim(),
            area: registerForm.area.trim(),
          }
        : {}),
      ...(registerForm.role === "VET"
        ? {
            qualification: registerForm.qualification.trim(),
            clinicName: registerForm.clinicName.trim(),
          }
        : {}),
    };

    setSubmitting(true);
    try {
      const res = await authAPI.register(payload);

      const { token, user } = normalizeAuthResponse(
        res.data,
        registerForm.role,
        registerForm.email.trim(),
        registerForm.fullName.trim()
      );

      if (token) {
        localStorage.setItem("pawconnect_token", token);
      }
      localStorage.setItem("pawconnect_user", JSON.stringify(user));

      setFeedback({
        type: "success",
        text: `Account created for ${user.fullName} (${user.role}).`,
      });

      onAuthSuccess?.(user);
    } catch (err) {
      setFeedback({
        type: "error",
        text: getApiErrorMessage(
          err,
          "Registration failed. Please verify your details and try again."
        ),
      });
    } finally {
      setSubmitting(false);
    }
  };

  const activeRoleInfo = ROLES.find((r) => r.value === registerForm.role);

  return (
    <div className="min-h-screen bg-[#F4F7FC] text-[#1E293B] flex flex-col">
      {/* Compact Header */}
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onBackHome}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-[#172554] hover:bg-slate-50"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Back to Home</span>
            </button>

            <div className="flex items-center gap-2 font-bold text-[#172554] text-base">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#2563EB] text-white">
                <Heart className="h-4 w-4 fill-current" />
              </span>
              <span>PawConnect</span>
            </div>
          </div>

          <div className="flex items-center gap-2 text-xs">
            <span className="hidden sm:inline text-[#64748B]">
              {mode === "login"
                ? "New to PawConnect?"
                : "Already have an account?"}
            </span>
            <button
              type="button"
              onClick={() =>
                handleSwitchMode(mode === "login" ? "register" : "login")
              }
              className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 font-semibold text-[#172554] hover:bg-slate-50"
            >
              {mode === "login" ? "Create Account" : "Sign In"}
            </button>
          </div>
        </div>
      </header>

      {/* Split Screen Body */}
      <main className="mx-auto grid w-full max-w-7xl flex-1 grid-cols-1 items-stretch gap-8 px-4 py-8 sm:px-6 lg:grid-cols-12 lg:py-10 lg:px-8">
        {/* Left Editorial Column */}
        <div className="hidden lg:flex lg:col-span-5 flex-col justify-between overflow-hidden rounded-2xl border border-slate-200 bg-[#172554] text-white">
          <div className="p-7 space-y-4">
            <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-medium text-blue-200">
              <ShieldCheck className="h-3.5 w-3.5 text-blue-300" />
              <span>Role-Scoped Welfare Workspace</span>
            </div>

            <h1 className="text-2xl font-bold leading-snug">
              Care, Rescue &amp; Adoption — Connected in One Place.
            </h1>

            <p className="text-xs leading-relaxed text-blue-200">
              Sign in or register as an Adopter, Shelter/NGO, Rescue
              Volunteer, or Veterinarian to access workflows tailored to your
              role.
            </p>
          </div>

          <div className="h-64 w-full overflow-hidden border-t border-blue-900/60">
            <img
              src={AUTH_IMAGE}
              alt="Caregiver petting a happy dog"
              className="h-full w-full object-cover"
            />
          </div>
        </div>

        {/* Right Auth Form Card */}
        <div className="lg:col-span-7 flex items-center justify-center">
          <div className="pc-card w-full max-w-xl p-6 sm:p-8 space-y-6">
            {/* Mode Tabs */}
            <div className="grid grid-cols-2 rounded-xl bg-[#F4F7FC] p-1 border border-slate-200">
              <button
                type="button"
                onClick={() => handleSwitchMode("login")}
                className={`rounded-lg py-2 text-xs sm:text-sm font-semibold transition-colors ${
                  mode === "login"
                    ? "bg-white text-[#172554] shadow-2xs"
                    : "text-[#64748B] hover:text-[#172554]"
                }`}
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() => handleSwitchMode("register")}
                className={`rounded-lg py-2 text-xs sm:text-sm font-semibold transition-colors ${
                  mode === "register"
                    ? "bg-white text-[#172554] shadow-2xs"
                    : "text-[#64748B] hover:text-[#172554]"
                }`}
              >
                Register Account
              </button>
            </div>

            <div>
              <h2 className="text-xl font-bold text-[#172554] sm:text-2xl">
                {mode === "login"
                  ? "Welcome back to PawConnect"
                  : "Join the PawConnect Network"}
              </h2>
              <p className="mt-1 text-xs sm:text-sm text-[#64748B]">
                {mode === "login"
                  ? "Enter your account credentials to open your dashboard."
                  : "Select your role and complete your profile details to get started."}
              </p>
            </div>

            {feedback && (
              <div
                className={`flex items-center gap-2 rounded-xl border px-4 py-3 text-xs ${
                  feedback.type === "error"
                    ? "border-red-200 bg-red-50 text-red-800"
                    : "border-emerald-200 bg-emerald-50 text-emerald-800"
                }`}
              >
                {feedback.type === "error" ? (
                  <AlertCircle className="h-4 w-4 shrink-0" />
                ) : (
                  <CheckCircle2 className="h-4 w-4 shrink-0" />
                )}
                <span>{feedback.text}</span>
              </div>
            )}

            {/* LOGIN FORM */}
            {mode === "login" ? (
              <form onSubmit={handleLoginSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Email or Username *
                  </label>
                  <input
                    type="text"
                    required
                    value={loginForm.email}
                    onChange={(e) =>
                      setLoginForm({ ...loginForm, email: e.target.value })
                    }
                    placeholder="you@example.com"
                    className="pc-input"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Password *
                  </label>
                  <div className="relative">
                    <input
                      type={showPassword ? "text" : "password"}
                      required
                      value={loginForm.password}
                      onChange={(e) =>
                        setLoginForm({ ...loginForm, password: e.target.value })
                      }
                      placeholder="Enter your password"
                      className="pc-input pr-10"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      aria-label={
                        showPassword ? "Hide password" : "Show password"
                      }
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                    >
                      {showPassword ? (
                        <EyeOff className="h-4 w-4" />
                      ) : (
                        <Eye className="h-4 w-4" />
                      )}
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="pc-btn-primary w-full py-2.5 text-sm disabled:opacity-60"
                >
                  {submitting ? "Signing In..." : "Sign In"}
                </button>
              </form>
            ) : (
              /* REGISTER FORM */
              <form onSubmit={handleRegisterSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1.5">
                    Select Role *
                  </label>
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                    {ROLES.map((r) => {
                      const active = registerForm.role === r.value;
                      return (
                        <button
                          key={r.value}
                          type="button"
                          onClick={() =>
                            setRegisterForm({ ...registerForm, role: r.value })
                          }
                          className={`rounded-xl border p-3 text-left transition-colors ${
                            active
                              ? "border-[#2563EB] bg-[#EFF6FF] text-[#172554]"
                              : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                          }`}
                        >
                          <p className="text-xs font-bold">{r.label}</p>
                        </button>
                      );
                    })}
                  </div>
                  {activeRoleInfo && (
                    <p className="mt-1.5 text-[11px] text-[#64748B]">
                      {activeRoleInfo.hint}
                    </p>
                  )}
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Full Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={registerForm.fullName}
                      onChange={(e) =>
                        setRegisterForm({
                          ...registerForm,
                          fullName: e.target.value,
                        })
                      }
                      placeholder="Your full name"
                      className="pc-input"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Phone Number
                    </label>
                    <input
                      type="text"
                      value={registerForm.phone}
                      onChange={(e) =>
                        setRegisterForm({
                          ...registerForm,
                          phone: e.target.value,
                        })
                      }
                      placeholder="+91 98765 43210"
                      className="pc-input"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Email Address *
                    </label>
                    <input
                      type="email"
                      required
                      value={registerForm.email}
                      onChange={(e) =>
                        setRegisterForm({
                          ...registerForm,
                          email: e.target.value,
                        })
                      }
                      placeholder="you@example.com"
                      className="pc-input"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Password *
                    </label>
                    <input
                      type={showPassword ? "text" : "password"}
                      required
                      value={registerForm.password}
                      onChange={(e) =>
                        setRegisterForm({
                          ...registerForm,
                          password: e.target.value,
                        })
                      }
                      placeholder="Create a password"
                      className="pc-input"
                    />
                  </div>
                </div>

                {/* Role-specific optional/extra fields */}
                {registerForm.role === "SHELTER" && (
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 rounded-xl bg-[#F4F7FC] p-3.5 border border-slate-200">
                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1">
                        Shelter / NGO Name
                      </label>
                      <input
                        type="text"
                        value={registerForm.organizationName}
                        onChange={(e) =>
                          setRegisterForm({
                            ...registerForm,
                            organizationName: e.target.value,
                          })
                        }
                        placeholder="Organization name"
                        className="pc-input bg-white"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1">
                        Registration No.
                      </label>
                      <input
                        type="text"
                        value={registerForm.registrationNumber}
                        onChange={(e) =>
                          setRegisterForm({
                            ...registerForm,
                            registrationNumber: e.target.value,
                          })
                        }
                        placeholder="AWBI / NGO Reg #"
                        className="pc-input bg-white"
                      />
                    </div>
                  </div>
                )}

                {registerForm.role === "VOLUNTEER" && (
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 rounded-xl bg-[#F4F7FC] p-3.5 border border-slate-200">
                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1">
                        Availability
                      </label>
                      <input
                        type="text"
                        value={registerForm.availability}
                        onChange={(e) =>
                          setRegisterForm({
                            ...registerForm,
                            availability: e.target.value,
                          })
                        }
                        className="pc-input bg-white"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1">
                        Preferred Area
                      </label>
                      <input
                        type="text"
                        value={registerForm.area}
                        onChange={(e) =>
                          setRegisterForm({
                            ...registerForm,
                            area: e.target.value,
                          })
                        }
                        placeholder="Neighborhood / Zone"
                        className="pc-input bg-white"
                      />
                    </div>
                  </div>
                )}

                {registerForm.role === "VET" && (
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 rounded-xl bg-[#F4F7FC] p-3.5 border border-slate-200">
                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1">
                        Qualification
                      </label>
                      <input
                        type="text"
                        value={registerForm.qualification}
                        onChange={(e) =>
                          setRegisterForm({
                            ...registerForm,
                            qualification: e.target.value,
                          })
                        }
                        placeholder="BVSc & AH"
                        className="pc-input bg-white"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1">
                        Clinic / Hospital Name
                      </label>
                      <input
                        type="text"
                        value={registerForm.clinicName}
                        onChange={(e) =>
                          setRegisterForm({
                            ...registerForm,
                            clinicName: e.target.value,
                          })
                        }
                        placeholder="Clinic name"
                        className="pc-input bg-white"
                      />
                    </div>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  className="pc-btn-primary w-full py-2.5 text-sm disabled:opacity-60"
                >
                  {submitting ? "Creating Account..." : "Create Account"}
                </button>
              </form>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}