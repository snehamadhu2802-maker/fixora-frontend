import React, { useState, useEffect, useRef } from "react";
import { useSelector, useDispatch } from "react-redux";
import { updateProfile, addNotification } from "../../redux/slices/authSlice.js";
import { authAPI, getAvatarUrl } from "../../api/api.js";
import {
  FaCheckCircle,
  FaRedo,
  FaInfoCircle,
  FaBriefcase,
  FaClock,
  FaCamera,
  FaUpload,
  FaTimes,
} from "react-icons/fa";

export default function ProviderProfile() {
  const dispatch = useDispatch();
  const authUser = useSelector((state) => state.auth.user);
  const fileInputRef = useRef(null);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  // Photo upload & preview state
  const [selectedPhotoFile, setSelectedPhotoFile] = useState(null);
  const [selectedPhotoPreview, setSelectedPhotoPreview] = useState("");
  const [photoUploading, setPhotoUploading] = useState(false);
  const [photoError, setPhotoError] = useState("");
  const [photoSuccess, setPhotoSuccess] = useState("");

  const [form, setForm] = useState({
    name: "",
    email: "",
    profession: "",
    phone: "",
    city: "",
    address: "",
    experience: "",
    bio: "",
    avatar: "",
  });

  // Fetch logged-in provider's actual User document from MongoDB
  const fetchProfile = async () => {
    setLoading(true);
    setError("");

    try {
      const response = await authAPI.me();
      if (!response || !response.success || !response.user) {
        throw new Error(response?.message || "Failed to load profile.");
      }

      const u = response.user;
      setForm({
        name: u.name || "",
        email: u.email || "",
        profession: u.profession || "",
        phone: u.phone || "",
        city: u.city || "",
        address: u.address || "",
        experience: u.experience || "",
        bio: u.bio || "",
        avatar: u.avatar || "",
      });

      // Synchronize Redux user state with real database document
      dispatch(updateProfile(u));
    } catch (err) {
      setError(
        err.message || "Unable to connect to server. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProfile();
  }, []);

  // Handle image file selection
  const handleFileSelect = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      setPhotoError("Image size exceeds 5 MB. Please select a smaller photo.");
      if (fileInputRef.current) fileInputRef.current.value = "";
      return;
    }

    if (!file.type.match(/^image\/(jpeg|jpg|png|webp)$/i)) {
      setPhotoError(
        "Invalid format. Only JPG, JPEG, PNG, and WEBP image files are allowed."
      );
      if (fileInputRef.current) fileInputRef.current.value = "";
      return;
    }

    setPhotoError("");
    setPhotoSuccess("");
    setSelectedPhotoFile(file);
    setSelectedPhotoPreview(URL.createObjectURL(file));
  };

  // Upload and persist photo in backend MongoDB
  const handleConfirmPhotoUpload = async () => {
    if (!selectedPhotoFile) return;

    setPhotoUploading(true);
    setPhotoError("");
    setPhotoSuccess("");

    try {
      const response = await authAPI.uploadAvatar(selectedPhotoFile);
      if (!response || !response.success) {
        throw new Error(response?.message || "Failed to upload photo.");
      }

      const updatedAvatar = response.avatar || response.user?.avatar || "";

      setForm((prev) => ({
        ...prev,
        avatar: updatedAvatar,
      }));

      // Update Redux state and persistent localStorage
      dispatch(updateProfile(response.user));

      setPhotoSuccess("Profile photo uploaded and saved successfully!");
      setSelectedPhotoFile(null);
      setSelectedPhotoPreview("");
      if (fileInputRef.current) fileInputRef.current.value = "";

      dispatch(
        addNotification({
          message: "Profile photo updated successfully.",
          type: "success",
        })
      );
    } catch (err) {
      setPhotoError(err.message || "Failed to upload profile photo.");
    } finally {
      setPhotoUploading(false);
    }
  };

  const handleCancelPhotoSelection = () => {
    setSelectedPhotoFile(null);
    setSelectedPhotoPreview("");
    setPhotoError("");
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError("");
    setSuccessMsg("");

    try {
      const payload = {
        name: form.name.trim(),
        phone: form.phone.trim(),
        profession: form.profession.trim(),
        experience: form.experience.trim(),
        city: form.city.trim(),
        address: form.address.trim(),
        bio: form.bio.trim(),
        ...(form.avatar ? { avatar: form.avatar.trim() } : {}),
      };

      const response = await authAPI.updateProfile(payload);
      if (!response || !response.success || !response.user) {
        throw new Error(response?.message || "Failed to save profile changes.");
      }

      dispatch(updateProfile(response.user));
      setSuccessMsg("Provider profile updated successfully in database.");
      dispatch(
        addNotification({
          message: "Profile updated successfully.",
          type: "success",
        })
      );
    } catch (err) {
      setError(err.message || "Failed to save profile. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  const initialLetter = form.name ? form.name.charAt(0).toUpperCase() : "P";
  const displayAvatar =
    selectedPhotoPreview || (form.avatar ? getAvatarUrl(form.avatar) : "");

  return (
    <div className="space-y-6 animate-fade-in max-w-2xl">
      {/* Title */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-[#748873]">
            Professional Profile
          </span>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#252525] mt-1">
            Provider Credentials
          </h1>
          <p className="text-xs sm:text-sm text-[#77746F] mt-1">
            Maintain your verified contact information, trade experience, and
            public bio shown to homeowners.
          </p>
        </div>

        <button
          onClick={fetchProfile}
          disabled={loading}
          className="p-2.5 rounded-xl border border-[#E8E6E0] hover:bg-[#FAF9F6] text-[#77746F] hover:text-[#252525] text-xs font-semibold flex items-center gap-1.5 self-start sm:self-auto transition-colors shadow-xs"
          title="Reload profile from database"
        >
          <FaRedo size={12} className={loading ? "animate-spin" : ""} />
        </button>
      </div>

      {/* Loading Skeleton */}
      {loading && (
        <div className="bg-white rounded-3xl border border-[#E8E6E0] p-8 shadow-xs animate-pulse space-y-6">
          <div className="flex items-center gap-4">
            <div className="w-20 h-20 rounded-2xl bg-[#FAF9F6] border border-[#E8E6E0]" />
            <div className="space-y-2 flex-1">
              <div className="h-4 bg-[#FAF9F6] rounded w-1/3" />
              <div className="h-3 bg-[#FAF9F6] rounded w-1/4" />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="h-10 bg-[#FAF9F6] rounded-xl" />
            <div className="h-10 bg-[#FAF9F6] rounded-xl" />
          </div>
        </div>
      )}

      {/* Error Notice */}
      {error && (
        <div className="p-4 bg-[#FBF2F2] border border-[#EFCFCF] rounded-2xl flex items-center gap-3 text-[#9E3D3D] text-xs shadow-xs">
          <FaInfoCircle className="shrink-0" size={16} />
          <span className="flex-1">{error}</span>
        </div>
      )}

      {/* Success Notice */}
      {successMsg && (
        <div className="p-4 bg-[#F0F6F2] border border-[#C2DBC7] rounded-2xl flex items-center gap-3 text-[#4F7355] text-xs font-medium shadow-xs">
          <FaCheckCircle className="shrink-0 text-[#4F7355]" size={16} />
          <span>{successMsg}</span>
        </div>
      )}

      {/* Profile Form Card */}
      {!loading && (
        <div className="bg-white rounded-3xl border border-[#E8E6E0] p-6 sm:p-8 shadow-xs space-y-6">
          {/* Header / Avatar Upload Section */}
          <div className="space-y-4 pb-6 border-b border-[#E8E6E0]">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <div className="relative group shrink-0">
                  {displayAvatar ? (
                    <img
                      src={displayAvatar}
                      alt={form.name}
                      className="w-20 h-20 rounded-2xl object-cover ring-2 ring-[#748873]/20 shadow-xs"
                    />
                  ) : (
                    <div className="w-20 h-20 rounded-2xl bg-[#748873] text-white flex items-center justify-center font-black text-2xl shadow-xs ring-2 ring-[#748873]/20">
                      {initialLetter}
                    </div>
                  )}

                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    title="Change Photo"
                    className="absolute -bottom-1 -right-1 p-2 rounded-xl bg-[#748873] hover:bg-[#5E705D] text-white shadow-xs transition-colors"
                  >
                    <FaCamera size={12} />
                  </button>

                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/jpg"
                    onChange={handleFileSelect}
                    className="hidden"
                  />
                </div>

                <div className="space-y-1">
                  <p className="font-extrabold text-[#252525] text-lg">
                    {form.name || "Provider"}
                  </p>
                  <p className="text-xs text-[#748873] font-bold flex items-center gap-1.5">
                    <FaBriefcase size={11} />{" "}
                    {form.profession || "Trade Specialist"}
                  </p>

                  <div className="flex items-center gap-2 pt-0.5 flex-wrap">
                    <span className="px-2.5 py-0.5 rounded-lg text-[10px] bg-[#F0F6F2] text-[#4F7355] font-bold border border-[#C2DBC7] inline-flex items-center gap-1">
                      <FaCheckCircle size={9} /> Verified Professional
                    </span>

                    {authUser?.createdAt && (
                      <span className="text-[10px] text-[#77746F] flex items-center gap-1">
                        <FaClock size={9} /> Member since{" "}
                        {new Date(authUser.createdAt).toLocaleDateString()}
                      </span>
                    )}
                  </div>
                </div>
              </div>

              {/* Upload / Change Photo Button */}
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="px-3.5 py-2 rounded-xl border border-[#E8E6E0] hover:bg-[#FAF9F6] text-[#252525] font-semibold text-xs transition-colors flex items-center gap-1.5 self-start sm:self-auto shadow-xs"
              >
                <FaCamera size={11} className="text-[#748873]" />
                <span>{form.avatar ? "Change Photo" : "Upload Photo"}</span>
              </button>
            </div>

            {/* Selected Photo Confirmation & Preview Banner */}
            {selectedPhotoFile && (
              <div className="p-4 rounded-2xl bg-[#FAF9F6] border border-[#E8E6E0] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs animate-fade-in">
                <div className="space-y-0.5">
                  <p className="font-bold text-[#252525] flex items-center gap-1.5">
                    <FaUpload className="text-[#748873]" />
                    New Photo Selected: {selectedPhotoFile.name}
                  </p>
                  <p className="text-[11px] text-[#77746F]">
                    File size: {(selectedPhotoFile.size / 1024).toFixed(0)} KB.
                    Click "Save Photo" to upload and persist to your profile.
                  </p>
                </div>

                <div className="flex items-center gap-2 self-end sm:self-center">
                  <button
                    type="button"
                    disabled={photoUploading}
                    onClick={handleConfirmPhotoUpload}
                    className="px-3.5 py-1.5 bg-[#748873] hover:bg-[#5E705D] disabled:opacity-60 text-white rounded-xl font-bold text-xs flex items-center gap-1.5 shadow-xs transition-colors"
                  >
                    {photoUploading ? (
                      <>
                        <FaRedo size={10} className="animate-spin" />
                        <span>Uploading...</span>
                      </>
                    ) : (
                      <>
                        <FaCheckCircle size={11} />
                        <span>Save Photo</span>
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    disabled={photoUploading}
                    onClick={handleCancelPhotoSelection}
                    className="px-3 py-1.5 bg-white hover:bg-[#FAF9F6] text-[#252525] rounded-xl font-semibold text-xs border border-[#E8E6E0] transition-colors flex items-center gap-1"
                  >
                    <FaTimes size={10} />
                    <span>Cancel</span>
                  </button>
                </div>
              </div>
            )}

            {/* Photo Error Banner */}
            {photoError && (
              <div className="p-3 bg-[#FBF2F2] border border-[#EFCFCF] rounded-xl flex items-center gap-2 text-[#9E3D3D] text-xs">
                <FaInfoCircle size={14} className="shrink-0" />
                <span>{photoError}</span>
              </div>
            )}

            {/* Photo Success Banner */}
            {photoSuccess && (
              <div className="p-3 bg-[#F0F6F2] border border-[#C2DBC7] rounded-xl flex items-center gap-2 text-[#4F7355] text-xs font-medium">
                <FaCheckCircle size={14} className="shrink-0 text-[#4F7355]" />
                <span>{photoSuccess}</span>
              </div>
            )}
          </div>

          {/* Form Fields */}
          <form onSubmit={handleSubmit} className="space-y-5 text-xs sm:text-sm">
            {/* Row 1: Full Name & Trade */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block font-semibold text-[#252525] mb-1">
                  Full Name <span className="text-[#9E3D3D]">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="e.g. Arun"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E8E6E0] focus:outline-none focus:ring-2 focus:ring-[#748873]/20 focus:border-[#748873] bg-[#FAF9F6] text-[#252525] placeholder-[#A09D96]"
                />
              </div>

              <div>
                <label className="block font-semibold text-[#252525] mb-1">
                  Trade / Profession <span className="text-[#9E3D3D]">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={form.profession}
                  onChange={(e) =>
                    setForm({ ...form, profession: e.target.value })
                  }
                  placeholder="e.g. Senior Electrician"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E8E6E0] focus:outline-none focus:ring-2 focus:ring-[#748873]/20 focus:border-[#748873] bg-[#FAF9F6] text-[#252525] placeholder-[#A09D96]"
                />
              </div>
            </div>

            {/* Row 2: Registered Email & Phone */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block font-semibold text-[#252525] mb-1">
                  Registered Email Address (Locked)
                </label>
                <input
                  type="email"
                  disabled
                  value={form.email}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E8E6E0] bg-[#FAF9F6] text-[#77746F] cursor-not-allowed font-mono text-xs"
                />
                <span className="text-[10px] text-[#77746F] mt-0.5 block">
                  Email change requires admin verification.
                </span>
              </div>

              <div>
                <label className="block font-semibold text-[#252525] mb-1">
                  Contact Phone Number <span className="text-[#9E3D3D]">*</span>
                </label>
                <input
                  type="tel"
                  required
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  placeholder="e.g. +91 98765 43210"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E8E6E0] focus:outline-none focus:ring-2 focus:ring-[#748873]/20 focus:border-[#748873] bg-[#FAF9F6] text-[#252525] placeholder-[#A09D96]"
                />
              </div>
            </div>

            {/* Row 3: Years of Experience & City */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block font-semibold text-[#252525] mb-1">
                  Years of Experience <span className="text-[#9E3D3D]">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={form.experience}
                  onChange={(e) =>
                    setForm({ ...form, experience: e.target.value })
                  }
                  placeholder="e.g. 7 Years"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E8E6E0] focus:outline-none focus:ring-2 focus:ring-[#748873]/20 focus:border-[#748873] bg-[#FAF9F6] text-[#252525] placeholder-[#A09D96]"
                />
              </div>

              <div>
                <label className="block font-semibold text-[#252525] mb-1">
                  Operational City / Base <span className="text-[#9E3D3D]">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={form.city}
                  onChange={(e) => setForm({ ...form, city: e.target.value })}
                  placeholder="e.g. Thrissur"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E8E6E0] focus:outline-none focus:ring-2 focus:ring-[#748873]/20 focus:border-[#748873] bg-[#FAF9F6] text-[#252525] placeholder-[#A09D96]"
                />
              </div>
            </div>

            {/* Full Address */}
            <div>
              <label className="block font-semibold text-[#252525] mb-1">
                Full Workshop / Physical Address <span className="text-[#9E3D3D]">*</span>
              </label>
              <textarea
                rows={2}
                required
                value={form.address}
                onChange={(e) => setForm({ ...form, address: e.target.value })}
                placeholder="e.g. Thrissur, near railway station"
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E8E6E0] focus:outline-none focus:ring-2 focus:ring-[#748873]/20 focus:border-[#748873] bg-[#FAF9F6] text-[#252525] placeholder-[#A09D96] resize-none"
              />
            </div>

            {/* Bio / About */}
            <div>
              <label className="block font-semibold text-[#252525] mb-1">
                Professional Bio / About Description
              </label>
              <textarea
                rows={3}
                value={form.bio}
                onChange={(e) => setForm({ ...form, bio: e.target.value })}
                placeholder="Describe your trade background, certifications, and service specialties to help customers choose you..."
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E8E6E0] focus:outline-none focus:ring-2 focus:ring-[#748873]/20 focus:border-[#748873] bg-[#FAF9F6] text-[#252525] placeholder-[#A09D96]"
              />
            </div>

            {/* Submit Button */}
            <div className="pt-2">
              <button
                type="submit"
                disabled={saving}
                className="px-6 py-3 rounded-xl bg-[#748873] hover:bg-[#5E705D] disabled:opacity-60 text-white font-bold text-xs sm:text-sm shadow-xs transition-all flex items-center gap-2 active:scale-[0.98]"
              >
                <FaCheckCircle size={14} />
                <span>{saving ? "Saving Changes..." : "Save Profile"}</span>
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
