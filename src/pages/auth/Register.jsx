import React, { useState, useEffect } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { useDispatch } from "react-redux";
import { addNotification } from "../../redux/slices/authSlice.js";
import { authAPI, serviceAPI } from "../../api/api.js";
import {
  FaWrench,
  FaUser,
  FaUserTie,
  FaBriefcase,
  FaClock,
  FaMapMarkerAlt,
  FaHome,
  FaIdCard,
  FaCamera,
  FaCheckCircle,
  FaHourglassHalf,
  FaEye,
  FaEyeSlash,
  FaShieldAlt,
  FaInfoCircle,
  FaRedo,
} from "react-icons/fa";

export default function Register() {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const initialRole =
    searchParams.get("role") === "provider" ? "provider" : "customer";

  const [role, setRole] = useState(initialRole);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  // Provider specific fields
  const [profession, setProfession] = useState("");
  const [experience, setExperience] = useState("");
  const [city, setCity] = useState("");
  const [address, setAddress] = useState("");

  // Dynamic services catalog state
  const [services, setServices] = useState([]);
  const [servicesLoading, setServicesLoading] = useState(false);
  const [servicesError, setServicesError] = useState("");

  // Document upload state (client-side reference / verification indicator)
  const [profilePhotoFile, setProfilePhotoFile] = useState(null);
  const [photoPreview, setPhotoPreview] = useState("");
  const [idProofFile, setIdProofFile] = useState(null);

  // Form submission & UI state
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [providerRegistered, setProviderRegistered] = useState(false);
  const [submittedData, setSubmittedData] = useState(null);

  const handlePhotoSelect = (e) => {
    const file = e.target.files?.[0];
    if (!file) {
      setProfilePhotoFile(null);
      setPhotoPreview("");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError("Profile photo size must be less than 5 MB.");
      e.target.value = "";
      return;
    }

    if (!file.type.match(/^image\/(jpeg|jpg|png|webp)$/i)) {
      setError("Only JPG, JPEG, PNG, and WEBP image files are allowed.");
      e.target.value = "";
      return;
    }

    setError("");
    setProfilePhotoFile(file);
    setPhotoPreview(URL.createObjectURL(file));
  };

  // Synchronize role with query parameters if changed externally
  useEffect(() => {
    const roleParam = searchParams.get("role");
    if (roleParam === "provider" || roleParam === "customer") {
      setRole(roleParam);
    }
  }, [searchParams]);

  const handleRoleChange = (newRole) => {
    setRole(newRole);
    setError("");
    if (newRole === "provider") {
      setProfession("");
    }
    setSearchParams({ role: newRole });
  };

  // Fetch active services catalog dynamically from MongoDB
  const fetchServices = async () => {
    setServicesLoading(true);
    setServicesError("");
    try {
      const res = await serviceAPI.getAll();
      const activeList = Array.isArray(res?.services)
        ? res.services.filter((s) => s.isActive !== false)
        : [];
      setServices(activeList);
      setProfession((prev) => {
        if (prev && activeList.some((s) => s.name === prev)) {
          return prev;
        }
        return "";
      });
    } catch (err) {
      console.error("Failed to load active services:", err);
      setServicesError(
        err.message || "Failed to load services. Please check your connection."
      );
    } finally {
      setServicesLoading(false);
    }
  };

  useEffect(() => {
    if (role === "provider") {
      setProfession("");
      fetchServices();
    }
  }, [role]);

  const handleRegister = async (e) => {
    e.preventDefault();
    setError("");

    if (!name.trim()) {
      setError("Please enter your full name.");
      return;
    }

    if (!email.trim()) {
      setError("Please enter a valid email address.");
      return;
    }

    if (!phone.trim()) {
      setError("Please enter your phone number.");
      return;
    }

    if (password.length < 8) {
      setError("Password must contain at least 8 characters.");
      return;
    }

    // Additional validations for provider registration
    if (role === "provider") {
      if (servicesLoading) {
        setError("Please wait while services are loading.");
        return;
      }
      if (services.length === 0) {
        setError(
          servicesError ||
          "No active services available for registration. Please contact administrator."
        );
        return;
      }
      if (!profession.trim()) {
        setError("Please select your profession / trade category.");
        return;
      }
      if (!experience.trim()) {
        setError("Please enter your years of trade experience.");
        return;
      }
      if (!city.trim()) {
        setError("Please specify your operational city.");
        return;
      }
      if (!address.trim()) {
        setError("Please provide your full address / workshop location.");
        return;
      }
    }

    setLoading(true);

    try {
      let response;

      // If registering as a provider with an uploaded photo, send as FormData
      if (role === "provider" && profilePhotoFile) {
        const formData = new FormData();
        formData.append("name", name.trim());
        formData.append("email", email.trim().toLowerCase());
        formData.append("phone", phone.trim());
        formData.append("password", password);
        formData.append("role", role);
        formData.append("profession", profession.trim());
        formData.append("experience", experience.trim());
        formData.append("city", city.trim());
        formData.append("address", address.trim());
        formData.append("profilePhoto", profilePhotoFile);

        response = await authAPI.register(formData);
      } else {
        // Standard JSON payload for customers or providers without initial photo
        const payload = {
          name: name.trim(),
          email: email.trim().toLowerCase(),
          phone: phone.trim(),
          password,
          role,
          city: city.trim(),
          address: address.trim(),
          ...(role === "provider"
            ? {
              profession: profession.trim(),
              experience: experience.trim(),
            }
            : {}),
        };

        response = await authAPI.register(payload);
      }

      if (!response.success && !response.user && !response.token) {
        throw new Error(
          response.message || "Registration failed. Please try again."
        );
      }

      // If registered as a Service Provider:
      // 1. Never automatically log in pending providers
      // 2. Do not save tokens to localStorage or Redux auth state
      // 3. Show clear pending approval confirmation message
      if (role === "provider") {
        setSubmittedData({
          name: name.trim(),
          email: email.trim(),
          phone: phone.trim(),
          profession: profession.trim(),
          experience: experience.trim(),
          city: city.trim(),
          address: address.trim(),
          hasPhoto: Boolean(profilePhotoFile),
          photoPreview,
          hasId: Boolean(idProofFile),
        });
        setProviderRegistered(true);

        dispatch(
          addNotification({
            message:
              "Registration successful. Your account is waiting for admin approval.",
            type: "success",
          })
        );
        return;
      }

      // Customer registration flow
      dispatch(
        addNotification({
          message:
            response.message ||
            "Account created successfully. Please login.",
          type: "success",
        })
      );

      navigate(`/login?role=customer`, {
        replace: true,
        state: {
          registrationSuccess: true,
          message: "Account created successfully. Please login.",
        },
      });
    } catch (err) {
      setError(err.message || "Registration failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  // -------------------------------------------------------------------------
  // Render Provider Pending Approval Screen upon successful provider signup
  // -------------------------------------------------------------------------
  if (providerRegistered && submittedData) {
    return (
      <div className="min-h-[85vh] flex items-center justify-center px-4 py-8 sm:py-12 relative z-10">
        <div className="w-full max-w-lg bg-white rounded-2xl border border-[#E8E6E0] p-8 shadow-xs space-y-6 animate-fade-in">
          {/* Header Badge */}
          <div className="text-center space-y-3">
            <div className="w-14 h-14 rounded-2xl bg-[#FAF6EE] border border-[#EADBCA] text-[#8C6420] flex items-center justify-center mx-auto shadow-xs">
              <FaHourglassHalf className="text-2xl" />
            </div>

            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-[#FAF6EE] text-[#8C6420] border border-[#EADBCA] text-xs font-semibold">
              <FaShieldAlt size={11} />
              Provider Account Pending Approval
            </div>

            <h1 className="text-2xl font-bold text-[#252525]">
              Application Submitted
            </h1>
          </div>

          {/* Primary Required Alert Box */}
          <div className="p-4 rounded-xl bg-[#FAF6EE] border border-[#EADBCA] text-[#8C6420] space-y-2">
            <div className="flex items-start gap-3">
              <FaCheckCircle className="text-[#8C6420] text-lg shrink-0 mt-0.5" />
              <div>
                <p className="font-bold text-sm">
                  Registration successful. Your account is waiting for admin approval.
                </p>
                <p className="text-xs text-[#8C6420]/90 mt-1 leading-relaxed">
                  Thank you for applying to join FIXORA as a verified professional.
                  Our administrative team verifies provider credentials and trade
                  qualifications before granting access.
                </p>
              </div>
            </div>
          </div>

          {/* Submitted Details Overview */}
          <div className="bg-[#FAF9F6] rounded-xl border border-[#E8E6E0] p-4 space-y-3 text-xs">
            {submittedData.photoPreview && (
              <div className="text-center pb-2 border-b border-[#E8E6E0]">
                <img
                  src={submittedData.photoPreview}
                  alt={submittedData.name}
                  className="w-16 h-16 rounded-xl object-cover ring-2 ring-[#748873]/30 mx-auto shadow-xs"
                />
                <span className="text-[11px] text-[#4F7355] font-semibold block mt-1">
                  ✓ Profile Photo Attached
                </span>
              </div>
            )}

            <h3 className="font-bold text-[#77746F] uppercase tracking-wider text-[11px]">
              Application Summary
            </h3>

            <div className="grid grid-cols-2 gap-2.5 pt-1">
              <div>
                <span className="text-[#77746F] block text-[11px]">Full Name</span>
                <span className="font-semibold text-[#252525]">{submittedData.name}</span>
              </div>
              <div>
                <span className="text-[#77746F] block text-[11px]">Trade / Profession</span>
                <span className="font-semibold text-[#748873]">{submittedData.profession}</span>
              </div>
              <div>
                <span className="text-[#77746F] block text-[11px]">Email</span>
                <span className="font-semibold text-[#252525] break-all">{submittedData.email}</span>
              </div>
              <div>
                <span className="text-[#77746F] block text-[11px]">Phone</span>
                <span className="font-semibold text-[#252525]">{submittedData.phone}</span>
              </div>
              <div>
                <span className="text-[#77746F] block text-[11px]">Experience</span>
                <span className="font-semibold text-[#252525]">{submittedData.experience}</span>
              </div>
              <div>
                <span className="text-[#77746F] block text-[11px]">Operating City</span>
                <span className="font-semibold text-[#252525]">{submittedData.city}</span>
              </div>
            </div>

            {submittedData.address && (
              <div className="pt-2 border-t border-[#E8E6E0]">
                <span className="text-[#77746F] block text-[11px]">Address</span>
                <span className="font-medium text-[#252525]">{submittedData.address}</span>
              </div>
            )}
          </div>

          {/* Security & Access Notice */}
          <div className="flex items-start gap-2.5 p-3 rounded-xl bg-[#FAF9F6] border border-[#E8E6E0] text-[#77746F] text-xs leading-relaxed">
            <FaInfoCircle className="text-[#748873] shrink-0 mt-0.5" size={13} />
            <p>
              You cannot access the provider dashboard or accept service bookings until your account is approved.
              Once approved, you can sign in using your registered email and password.
            </p>
          </div>

          {/* Action Navigation */}
          <div className="space-y-2 pt-2">
            <Link
              to="/login?role=provider"
              className="w-full py-2.5 rounded-xl bg-[#748873] hover:bg-[#5E705D] text-white font-medium text-sm transition-all shadow-xs flex items-center justify-center gap-2 text-center"
            >
              Go to Provider Sign In
            </Link>

            <Link
              to="/"
              className="w-full py-2.5 rounded-xl bg-white hover:bg-[#FAF9F6] text-[#252525] border border-[#E8E6E0] font-medium text-xs transition-colors flex items-center justify-center text-center"
            >
              Return to Homepage
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // -------------------------------------------------------------------------
  // Main Registration Form
  // -------------------------------------------------------------------------
  return (
    <div className="min-h-[85vh] flex items-center justify-center px-4 py-8 sm:py-12 relative z-10">
      <div
        className={`w-full ${role === "provider" ? "max-w-2xl" : "max-w-md"
          } bg-white rounded-2xl border border-[#E8E6E0] p-6 sm:p-8 shadow-xs space-y-6 transition-all duration-300 mt-2`}
      >
        {/* Brand Header */}
        <div className="text-center space-y-2">
          <div className="w-10 h-10 rounded-xl bg-[#748873] text-white flex items-center justify-center mx-auto shadow-xs">
            <FaWrench size={16} />
          </div>

          <h1 className="text-2xl font-bold text-[#252525]">
            {role === "provider"
              ? "Register as Service Provider"
              : "Create Customer Account"}
          </h1>

          <p className="text-xs text-[#77746F] max-w-sm mx-auto">
            {role === "provider"
              ? "Join FIXORA as a verified professional to offer your services, grow your clientele, and manage bookings."
              : "Join FIXORA to easily book trusted home repairs and cleaning professionals."}
          </p>
        </div>

        {/* Role Toggle Tabs */}
        <div className="grid grid-cols-2 gap-1.5 p-1.5 bg-[#F4F3F0] rounded-xl border border-[#E8E6E0]">
          <button
            type="button"
            onClick={() => handleRoleChange("customer")}
            className={`py-2.5 px-3 rounded-lg text-xs sm:text-sm font-semibold flex items-center justify-center gap-2 transition-all ${role === "customer"
                ? "bg-white text-[#748873] shadow-xs font-bold"
                : "text-[#77746F] hover:text-[#252525]"
              }`}
          >
            <FaUser size={13} />
            <span>I'm a Customer</span>
          </button>

          <button
            type="button"
            onClick={() => handleRoleChange("provider")}
            className={`py-2.5 px-3 rounded-lg text-xs sm:text-sm font-semibold flex items-center justify-center gap-2 transition-all ${role === "provider"
                ? "bg-white text-[#748873] shadow-xs font-bold"
                : "text-[#77746F] hover:text-[#252525]"
              }`}
          >
            <FaUserTie size={13} />
            <span>I'm a Service Provider</span>
          </button>
        </div>

        {/* Provider Approval Pre-notice */}
        {role === "provider" && (
          <div className="p-3.5 rounded-xl bg-[#F0F6F2] border border-[#C2DBC7] flex items-start gap-2.5 text-xs text-[#2E4A33]">
            <FaShieldAlt className="text-[#748873] shrink-0 mt-0.5" size={14} />
            <p className="leading-relaxed">
              <strong>Admin Approval Notice:</strong> Provider accounts require
              administrative verification before activation. You will receive
              approval once your trade details and credentials are confirmed.
            </p>
          </div>
        )}

        {/* Registration Form */}
        <form onSubmit={handleRegister} className="space-y-4 text-xs sm:text-sm">
          {/* Row 1: Full Name */}
          <div>
            <label className="block font-medium text-[#252525] mb-1.5">
              Full Name <span className="text-[#9E3D3D]">*</span>
            </label>
            <div className="relative">
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder={
                  role === "provider"
                    ? "e.g. Antony George (Master Electrician)"
                    : "e.g. Antony George"
                }
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E8E6E0] focus:outline-none focus:ring-2 focus:ring-[#748873]/15 focus:border-[#748873] bg-[#FAF9F6] text-[#252525] placeholder-[#A09D96]"
              />
            </div>
          </div>

          {/* Row 2: Email & Phone (Grid on provider screen) */}
          <div
            className={`grid grid-cols-1 ${role === "provider" ? "sm:grid-cols-2" : ""
              } gap-3.5`}
          >
            <div>
              <label className="block font-medium text-[#252525] mb-1.5">
                Email Address <span className="text-[#9E3D3D]">*</span>
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="e.g. provider@example.com"
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E8E6E0] focus:outline-none focus:ring-2 focus:ring-[#748873]/15 focus:border-[#748873] bg-[#FAF9F6] text-[#252525] placeholder-[#A09D96]"
              />
            </div>

            <div>
              <label className="block font-medium text-[#252525] mb-1.5">
                Phone Number <span className="text-[#9E3D3D]">*</span>
              </label>
              <input
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="e.g. +91 98765 43210"
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E8E6E0] focus:outline-none focus:ring-2 focus:ring-[#748873]/15 focus:border-[#748873] bg-[#FAF9F6] text-[#252525] placeholder-[#A09D96]"
              />
            </div>
          </div>

          {/* Provider Specific Section: Trade Profession & Experience */}
          {role === "provider" && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-1">
              <div>
                <label className="block font-medium text-[#252525] mb-1.5">
                  Profession / Service Category <span className="text-[#9E3D3D]">*</span>
                </label>
                {servicesLoading ? (
                  <div className="flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl border border-[#E8E6E0] bg-[#FAF9F6] text-[#77746F] text-sm">
                    <svg
                      className="animate-spin h-4 w-4 text-[#748873] shrink-0"
                      viewBox="0 0 24 24"
                      fill="none"
                    >
                      <circle
                        className="opacity-25"
                        cx="12"
                        cy="12"
                        r="10"
                        stroke="currentColor"
                        strokeWidth="4"
                      />
                      <path
                        className="opacity-75"
                        fill="currentColor"
                        d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"
                      />
                    </svg>
                    <span className="text-xs">Loading active services...</span>
                  </div>
                ) : servicesError ? (
                  <div className="p-2.5 rounded-xl bg-[#FBF2F2] border border-[#EFCFCF] text-xs text-[#9E3D3D] space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="truncate">{servicesError}</span>
                      <button
                        type="button"
                        onClick={fetchServices}
                        className="px-2.5 py-1 bg-[#9E3D3D] hover:bg-[#833030] text-white rounded-lg font-semibold inline-flex items-center gap-1 shrink-0 text-[11px] transition-colors"
                      >
                        <FaRedo size={9} /> Retry
                      </button>
                    </div>
                  </div>
                ) : services.length === 0 ? (
                  <div className="p-3 rounded-xl bg-[#FAF6EE] border border-[#EADBCA] text-[#8C6420] text-xs flex items-start gap-2">
                    <FaInfoCircle className="text-[#8C6420] mt-0.5 shrink-0" />
                    <span>
                      No active services available for registration. Please contact administrator.
                    </span>
                  </div>
                ) : (
                  <div className="relative">
                    <select
                      value={profession}
                      onChange={(e) => setProfession(e.target.value)}
                      required
                      className={`w-full px-3.5 py-2.5 rounded-xl border border-[#E8E6E0] focus:outline-none focus:ring-2 focus:ring-[#748873]/15 focus:border-[#748873] bg-[#FAF9F6] ${profession === ""
                          ? "text-[#A09D96]"
                          : "text-[#252525]"
                        } font-normal`}
                    >
                      <option value="" disabled>
                        Select a service / profession
                      </option>
                      {services.map((service) => (
                        <option key={service._id} value={service.name}>
                          {service.name}
                        </option>
                      ))}
                    </select>
                  </div>
                )}
              </div>

              <div>
                <label className="block font-medium text-[#252525] mb-1.5">
                  Years of Experience <span className="text-[#9E3D3D]">*</span>
                </label>
                <div className="relative">
                  <input
                    type="text"
                    required
                    value={experience}
                    onChange={(e) => setExperience(e.target.value)}
                    placeholder="e.g. 5 Years or 8+ Years"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#E8E6E0] focus:outline-none focus:ring-2 focus:ring-[#748873]/15 focus:border-[#748873] bg-[#FAF9F6] text-[#252525] placeholder-[#A09D96]"
                  />
                </div>
              </div>
            </div>
          )}

          {/* Provider Location Details: City & Address */}
          {role === "provider" && (
            <div className="space-y-3.5 pt-1">
              <div>
                <label className="block font-medium text-[#252525] mb-1.5">
                  City / Base Location <span className="text-[#9E3D3D]">*</span>
                </label>
                <div className="relative">
                  <input
                    type="text"
                    required
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder="e.g. Kochi, Ernakulam"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#E8E6E0] focus:outline-none focus:ring-2 focus:ring-[#748873]/15 focus:border-[#748873] bg-[#FAF9F6] text-[#252525] placeholder-[#A09D96]"
                  />
                </div>
              </div>

              <div>
                <label className="block font-medium text-[#252525] mb-1.5">
                  Full Address / Workshop Location <span className="text-[#9E3D3D]">*</span>
                </label>
                <textarea
                  rows={2}
                  required
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="e.g. Building 4B, MG Road, Near Metro Station, Kochi, 682016"
                  className="w-full px-3.5 py-2 rounded-xl border border-[#E8E6E0] focus:outline-none focus:ring-2 focus:ring-[#748873]/15 focus:border-[#748873] bg-[#FAF9F6] text-[#252525] placeholder-[#A09D96] resize-none"
                />
              </div>
            </div>
          )}

          {/* Provider Document Uploads (Profile Photo & ID Proof) */}
          {role === "provider" && (
            <div className="p-4 rounded-xl bg-[#FAF9F6] border border-[#E8E6E0] space-y-3">
              <div className="flex items-center gap-2">
                <FaIdCard className="text-[#748873]" size={14} />
                <h4 className="font-bold text-[#252525] text-xs">
                  Identity & Verification Documents
                </h4>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                {/* Profile Photo Upload */}
                <div className="p-3 bg-white rounded-xl border border-[#E8E6E0] space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-[#252525] flex items-center gap-1.5">
                      <FaCamera className="text-[#77746F]" />
                      Profile Photo
                    </span>
                    <span className="text-[10px] text-[#77746F] font-medium">Optional (Max 5MB)</span>
                  </div>

                  <div className="flex items-center gap-3">
                    {photoPreview ? (
                      <img
                        src={photoPreview}
                        alt="Preview"
                        className="w-12 h-12 rounded-xl object-cover ring-2 ring-[#748873]/30 shrink-0"
                      />
                    ) : null}

                    <div className="flex-1 min-w-0">
                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp,image/jpg"
                        onChange={handlePhotoSelect}
                        className="w-full text-xs text-[#77746F] file:mr-2 file:py-1 file:px-2.5 file:rounded-lg file:border-0 file:text-[11px] file:font-semibold file:bg-[#F1F4F0] file:text-[#748873] hover:file:bg-[#E2E9E1] cursor-pointer"
                      />
                      {profilePhotoFile && (
                        <p className="text-[11px] text-[#4F7355] font-medium truncate flex items-center gap-1 mt-1">
                          <FaCheckCircle size={10} /> {profilePhotoFile.name} ({(profilePhotoFile.size / 1024).toFixed(0)} KB)
                        </p>
                      )}
                    </div>
                  </div>
                </div>

                {/* ID Proof Upload */}
                <div className="p-3 bg-white rounded-xl border border-[#E8E6E0] space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-[#252525] flex items-center gap-1.5">
                      <FaIdCard className="text-[#77746F]" />
                      Government ID Proof
                    </span>
                    <span className="text-[10px] text-[#77746F] font-medium">Optional</span>
                  </div>
                  <input
                    type="file"
                    accept="image/*,.pdf"
                    onChange={(e) => setIdProofFile(e.target.files?.[0] || null)}
                    className="w-full text-xs text-[#77746F] file:mr-2 file:py-1 file:px-2.5 file:rounded-lg file:border-0 file:text-[11px] file:font-semibold file:bg-[#F1F4F0] file:text-[#748873] hover:file:bg-[#E2E9E1] cursor-pointer"
                  />
                  {idProofFile && (
                    <p className="text-[11px] text-[#4F7355] font-medium truncate flex items-center gap-1">
                      <FaCheckCircle size={10} /> {idProofFile.name}
                    </p>
                  )}
                </div>
              </div>

              <p className="text-[11px] text-[#77746F] leading-relaxed italic">
                * Note: Direct backend document file storage is handled via admin verification. Keep your government ID and trade certification ready for administrator review.
              </p>
            </div>
          )}

          {/* Password with Show/Hide toggle */}
          <div>
            <label className="block font-medium text-[#252525] mb-1.5">
              Password <span className="text-[#9E3D3D]">*</span>
            </label>
            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                required
                minLength={8}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Minimum 8 characters"
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E8E6E0] focus:outline-none focus:ring-2 focus:ring-[#748873]/15 focus:border-[#748873] bg-[#FAF9F6] text-[#252525] placeholder-[#A09D96] pr-10"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#77746F] hover:text-[#252525]"
                tabIndex={-1}
              >
                {showPassword ? <FaEyeSlash size={14} /> : <FaEye size={14} />}
              </button>
            </div>
            <p className="text-[11px] text-[#77746F] mt-1">
              Must be at least 8 characters long.
            </p>
          </div>

          {/* Error Message */}
          {error && (
            <div className="text-[#9E3D3D] text-xs bg-[#FBF2F2] border border-[#EFCFCF] p-3 rounded-xl flex items-center gap-2">
              <FaInfoCircle className="shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Submit Button */}
          <button
            type="submit"
            disabled={
              loading ||
              (role === "provider" && (servicesLoading || services.length === 0))
            }
            className="w-full py-3 rounded-xl bg-[#748873] hover:bg-[#5E705D] disabled:opacity-60 text-white font-medium text-sm transition-all shadow-xs"
          >
            {loading
              ? role === "provider"
                ? "Submitting application..."
                : "Creating account..."
              : role === "provider"
                ? "Submit Provider Application"
                : "Create Customer Account"}
          </button>
        </form>

        {/* Footer Navigation */}
        <p className="text-center text-xs text-[#77746F]">
          Already have an account?{" "}
          <Link
            to={`/login?role=${role}`}
            className="font-semibold text-[#748873] hover:text-[#5E705D] hover:underline"
          >
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
