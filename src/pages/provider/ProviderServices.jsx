import React, { useState, useEffect, useCallback } from "react";
import { useSelector, useDispatch } from "react-redux";
import { addNotification } from "../../redux/slices/authSlice.js";
import { providerAPI } from "../../api/api.js";
import {
  FaPlus,
  FaTrash,
  FaTimes,
  FaCheck,
  FaTools,
  FaClock,
  FaRedo,
  FaInfoCircle,
  FaSearch,
  FaCheckCircle,
} from "react-icons/fa";

export default function ProviderServices() {
  const dispatch = useDispatch();
  const authUser = useSelector((state) => state.auth.user);

  const [services, setServices] = useState([]);
  const [catalog, setCatalog] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionLoadingId, setActionLoadingId] = useState(null);

  // Modal to browse & link catalog services to provider's offerings
  const [browseModalOpen, setBrowseModalOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  const fetchServices = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const response = await providerAPI.getServices();
      if (!response || !response.success) {
        throw new Error(
          response?.message || "Failed to load provider services."
        );
      }
      setServices(response.services || []);
      setCatalog(response.catalog || []);
    } catch (err) {
      setError(
        err.message || "Unable to connect to server. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchServices();
  }, [fetchServices]);

  // Associate an active catalog service with this provider
  const handleAddService = async (serviceId, serviceName) => {
    setActionLoadingId(serviceId);
    try {
      const response = await providerAPI.addService(serviceId);
      if (!response.success) {
        throw new Error(response.message || "Failed to add service.");
      }
      dispatch(
        addNotification({
          message: `Service "${serviceName}" added to your offerings.`,
          type: "success",
        })
      );
      await fetchServices();
    } catch (err) {
      dispatch(
        addNotification({
          message: err.message || "Failed to link service.",
          type: "error",
        })
      );
    } finally {
      setActionLoadingId(null);
    }
  };

  // Remove service association from this provider (does not delete service from catalog)
  const handleRemoveService = async (serviceId, serviceName) => {
    if (
      !window.confirm(
        `Remove "${serviceName}" from your active service offerings?`
      )
    ) {
      return;
    }

    setActionLoadingId(serviceId);
    try {
      const response = await providerAPI.removeService(serviceId);
      if (!response.success) {
        throw new Error(response.message || "Failed to remove service.");
      }
      dispatch(
        addNotification({
          message: `Service "${serviceName}" removed from your offerings.`,
          type: "warning",
        })
      );
      await fetchServices();
    } catch (err) {
      dispatch(
        addNotification({
          message: err.message || "Failed to remove service.",
          type: "error",
        })
      );
    } finally {
      setActionLoadingId(null);
    }
  };

  const associatedIds = new Set(services.map((s) => s._id?.toString()));

  const filteredCatalog = catalog.filter((c) => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return (
      c.name?.toLowerCase().includes(q) ||
      c.category?.toLowerCase().includes(q) ||
      c.description?.toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-[#748873]">
            Service Offerings
          </span>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#252525] mt-1">
            Manage Your Services
          </h1>
          <p className="text-xs sm:text-sm text-[#77746F] mt-1">
            Configure the trades and services you provide to homeowners.
            {authUser?.profession ? ` (Trade: ${authUser.profession})` : ""}
          </p>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto">
          <button
            onClick={fetchServices}
            disabled={loading}
            className="p-2.5 rounded-xl border border-[#E8E6E0] hover:bg-[#FAF9F6] text-[#77746F] hover:text-[#252525] text-xs font-semibold flex items-center gap-1.5 transition-colors shadow-xs"
            title="Refresh services"
          >
            <FaRedo size={12} className={loading ? "animate-spin" : ""} />
          </button>

          <button
            onClick={() => setBrowseModalOpen(true)}
            className="px-4 py-2.5 rounded-xl bg-[#748873] hover:bg-[#5E705D] text-white font-bold text-xs sm:text-sm shadow-xs transition-all flex items-center gap-2 active:scale-[0.98]"
          >
            <FaPlus size={11} />
            <span>Add Services from Catalog</span>
          </button>
        </div>
      </div>

      {/* Loading Skeleton */}
      {loading && services.length === 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 animate-pulse">
          {[...Array(3)].map((_, i) => (
            <div
              key={i}
              className="h-44 bg-white rounded-2xl border border-[#E8E6E0]"
            />
          ))}
        </div>
      )}

      {/* Error View */}
      {error && (
        <div className="p-8 bg-white rounded-2xl border border-[#EFCFCF] text-center space-y-3 max-w-lg mx-auto shadow-xs">
          <FaInfoCircle className="text-[#9E3D3D] text-2xl mx-auto" />
          <h3 className="font-bold text-[#252525] text-sm">
            Unable to Load Services
          </h3>
          <p className="text-xs text-[#77746F]">{error}</p>
          <button
            onClick={fetchServices}
            className="px-4 py-2 bg-[#748873] text-white rounded-xl text-xs font-semibold hover:bg-[#5E705D] inline-flex items-center gap-2 shadow-xs transition-colors"
          >
            <FaRedo size={11} /> Retry
          </button>
        </div>
      )}

      {/* Active Provider Services Grid */}
      {!loading && !error && services.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {services.map((s) => (
            <div
              key={s._id}
              className="bg-white rounded-2xl border border-[#E8E6E0] p-5 shadow-xs flex flex-col justify-between space-y-4 hover:border-[#748873]/30 transition-colors"
            >
              <div>
                <div className="flex items-start justify-between gap-2 mb-2">
                  <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md bg-[#F1F4F0] text-[#748873] border border-[#E8E6E0]">
                    {s.category || "General Trade"}
                  </span>
                  <span className="text-xs font-semibold text-[#77746F] flex items-center gap-1">
                    <FaClock size={11} /> {s.duration || "1 hour"}
                  </span>
                </div>

                <h3 className="font-bold text-[#252525] text-base">{s.name}</h3>
                <p className="text-xs text-[#77746F] mt-1 line-clamp-2">
                  {s.description || "Professional service provided by verified technician."}
                </p>

                {s.includes && s.includes.length > 0 && (
                  <div className="mt-2.5 flex flex-wrap gap-1">
                    {s.includes.slice(0, 3).map((item, idx) => (
                      <span
                        key={idx}
                        className="text-[10px] px-1.5 py-0.5 rounded-md bg-[#FAF9F6] text-[#77746F] border border-[#E8E6E0]"
                      >
                        ✓ {item}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              <div className="pt-3 border-t border-[#E8E6E0] flex items-center justify-between">
                <div>
                  <span className="text-[10px] text-[#77746F] block font-medium">
                    Standard Fee
                  </span>
                  <span className="text-lg font-black text-[#252525]">
                    ₹{s.price}
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <span className="text-[11px] text-[#4F7355] font-semibold px-2 py-1 rounded-lg bg-[#F0F6F2] border border-[#C2DBC7] inline-flex items-center gap-1">
                    <FaCheck size={9} /> Active
                  </span>

                  <button
                    onClick={() => handleRemoveService(s._id, s.name)}
                    disabled={actionLoadingId === s._id}
                    className="p-2 rounded-lg text-[#77746F] hover:bg-[#FBF2F2] hover:text-[#9E3D3D] transition-colors"
                    title="Remove from my offerings"
                  >
                    <FaTrash size={13} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Useful Empty State when provider has NO services */}
      {!loading && !error && services.length === 0 && (
        <div className="py-16 px-4 text-center rounded-3xl bg-[#FAF9F6] border border-dashed border-[#E8E6E0] space-y-4 max-w-xl mx-auto">
          <div className="w-14 h-14 rounded-2xl bg-white text-[#748873] border border-[#E8E6E0] flex items-center justify-center mx-auto shadow-xs">
            <FaTools size={24} />
          </div>

          <div className="space-y-1">
            <h3 className="font-extrabold text-[#252525] text-base">
              No Services Currently Configured
            </h3>
            <p className="text-xs text-[#77746F] max-w-md mx-auto leading-relaxed">
              You do not have any trade services linked to your profile yet.
              Choose services matching your profession (
              <strong className="text-[#252525]">{authUser?.profession || "your trade"}</strong>) from the
              catalog so homeowners can book your expertise.
            </p>
          </div>

          <div className="pt-2">
            <button
              onClick={() => setBrowseModalOpen(true)}
              className="px-5 py-2.5 rounded-xl bg-[#748873] hover:bg-[#5E705D] text-white font-bold text-xs sm:text-sm shadow-xs transition-all inline-flex items-center gap-2 active:scale-[0.98]"
            >
              <FaPlus size={12} />
              <span>Browse Catalog & Add Services</span>
            </button>
          </div>
        </div>
      )}

      {/* Modal: Browse & Add Services from Platform Catalog */}
      {browseModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl border border-[#E8E6E0] max-w-2xl w-full max-h-[85vh] flex flex-col shadow-2xl animate-fade-in overflow-hidden">
            {/* Modal Header */}
            <div className="p-6 border-b border-[#E8E6E0] flex items-center justify-between">
              <div>
                <h3 className="text-lg font-extrabold text-[#252525]">
                  Service Catalog
                </h3>
                <p className="text-xs text-[#77746F]">
                  Select available services from MongoDB catalog to offer on your
                  profile
                </p>
              </div>

              <button
                onClick={() => setBrowseModalOpen(false)}
                className="p-2 text-[#77746F] hover:text-[#252525] rounded-xl hover:bg-[#FAF9F6] transition-colors"
              >
                <FaTimes size={16} />
              </button>
            </div>

            {/* Search Box */}
            <div className="p-4 border-b border-[#E8E6E0] bg-[#FAF9F6]">
              <div className="relative">
                <FaSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#77746F]" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search catalog by service name or trade category..."
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-[#E8E6E0] text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-[#748873]/20 focus:border-[#748873] bg-white text-[#252525] placeholder-[#A09D96]"
                />
              </div>
            </div>

            {/* Catalog List */}
            <div className="p-6 overflow-y-auto space-y-3.5 flex-1">
              {filteredCatalog.length > 0 ? (
                filteredCatalog.map((catService) => {
                  const isAlreadyAdded = associatedIds.has(
                    catService._id?.toString()
                  );
                  const isProcessing = actionLoadingId === catService._id;

                  return (
                    <div
                      key={catService._id}
                      className="p-4 rounded-xl border border-[#E8E6E0] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs sm:text-sm hover:border-[#748873]/30 transition-colors bg-white"
                    >
                      <div className="space-y-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-[#252525]">
                            {catService.name}
                          </span>
                          <span className="text-[10px] uppercase font-semibold px-2 py-0.5 rounded-md bg-[#F1F4F0] text-[#748873] border border-[#E8E6E0]">
                            {catService.category}
                          </span>
                        </div>

                        <p className="text-xs text-[#77746F] line-clamp-1">
                          {catService.description || "Active catalog service"}
                        </p>

                        <div className="flex items-center gap-3 text-xs text-[#77746F] pt-0.5">
                          <span>
                            Standard Price:{" "}
                            <strong className="text-[#252525]">
                              ₹{catService.price}
                            </strong>
                          </span>
                          <span>•</span>
                          <span>Duration: {catService.duration || "1 hour"}</span>
                        </div>
                      </div>

                      <div className="self-end sm:self-center shrink-0">
                        {isAlreadyAdded ? (
                          <span className="px-3 py-1.5 rounded-lg bg-[#F0F6F2] text-[#4F7355] text-xs font-semibold inline-flex items-center gap-1 border border-[#C2DBC7]">
                            <FaCheckCircle size={11} /> Offered by You
                          </span>
                        ) : (
                          <button
                            disabled={isProcessing}
                            onClick={() =>
                              handleAddService(catService._id, catService.name)
                            }
                            className="px-3.5 py-1.5 rounded-xl bg-[#748873] hover:bg-[#5E705D] disabled:opacity-60 text-white font-bold text-xs flex items-center gap-1.5 shadow-xs transition-colors active:scale-[0.98]"
                          >
                            <FaPlus size={10} />
                            <span>Add to Offerings</span>
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })
              ) : (
                <div className="py-8 text-center text-[#77746F] text-xs">
                  No active catalog services match your search query.
                </div>
              )}
            </div>

            {/* Modal Footer */}
            <div className="p-4 border-t border-[#E8E6E0] bg-[#FAF9F6] flex justify-end">
              <button
                onClick={() => setBrowseModalOpen(false)}
                className="px-4 py-2 rounded-xl bg-white border border-[#E8E6E0] hover:bg-[#FAF9F6] text-[#252525] font-semibold text-xs shadow-xs transition-colors"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
