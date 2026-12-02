
import React, { useState, useEffect } from "react";
import { Link, useNavigate, useLocation, useSearchParams } from "react-router-dom";
import { useDispatch } from "react-redux";
import { login, addNotification } from "../../redux/slices/authSlice.js";
import { authAPI } from "../../api/api.js";
import { FaWrench, FaEye, FaEyeSlash, FaInfoCircle } from "react-icons/fa";

export default function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const dispatch = useDispatch();

  const roleParam = searchParams.get("role");
  const initialRole = ["customer", "provider", "admin"].includes(roleParam)
    ? roleParam
    : "customer";

  const [role, setRole] = useState(initialRole);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(location.state?.error || "");
  const [infoMessage, setInfoMessage] = useState(location.state?.message || "");

  useEffect(() => {
    if (roleParam && ["customer", "provider", "admin"].includes(roleParam)) {
      setRole(roleParam);
    }
  }, [roleParam]);

  useEffect(() => {
    if (location.state?.error) {
      setError(location.state.error);
    }
    if (location.state?.message) {
      setInfoMessage(location.state.message);
    }
  }, [location.state]);

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const response = await authAPI.login({
        email: email.trim(),
        password,
        role,
      });

      if (!response.token || !response.user) {
        throw new Error("Invalid login response from server.");
      }

      dispatch(login({
        token: response.token,
        user: response.user,
      }));

      dispatch(addNotification({
        message: "Signed in successfully.",
        type: "success",
      }));

      if (response.user.role === "admin") {
        sessionStorage.removeItem("fixora_pending_booking");
        navigate("/admin/dashboard");
      } else if (response.user.role === "provider") {
        sessionStorage.removeItem("fixora_pending_booking");
        navigate("/provider/dashboard");
      } else {
        navigate("/customer/dashboard");
      }
    } catch (err) {
      setError(err.message || "Login failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md bg-white rounded-2xl border border-[#E8E6E0] p-8 shadow-xs space-y-6">
        <div className="text-center space-y-1.5">
          <div className="w-10 h-10 rounded-xl bg-[#748873] text-white flex items-center justify-center mx-auto mb-2 shadow-xs">
            <FaWrench size={16} />
          </div>
          <h1 className="text-2xl font-bold text-[#252525]">Sign in to FIXORA</h1>
          <p className="text-xs text-[#77746F]">Select your account type to proceed.</p>
        </div>

        <div className="grid grid-cols-3 gap-1 p-1 bg-[#F4F3F0] rounded-xl text-xs font-semibold border border-[#E8E6E0]">
          {["customer", "provider", "admin"].map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => setRole(item)}
              className={`py-2 rounded-lg transition-all capitalize ${
                role === item
                  ? "bg-white text-[#748873] shadow-xs font-bold"
                  : "text-[#77746F] hover:text-[#252525]"
              }`}
            >
              {item}
            </button>
          ))}
        </div>

        <form onSubmit={handleLogin} className="space-y-4 text-xs sm:text-sm">
          <div>
            <label className="block font-medium text-[#252525] mb-1.5">Email Address</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your registered email"
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#E8E6E0] focus:outline-none focus:border-[#748873] focus:ring-2 focus:ring-[#748873]/15 bg-[#FAF9F6] text-[#252525] placeholder-[#A09D96]"
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="font-medium text-[#252525]">Password</label>
              <Link to="/forgot-password" tabIndex={-1} className="text-xs text-[#748873] hover:text-[#5E705D] hover:underline">
                Forgot password?
              </Link>
            </div>

            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E8E6E0] focus:outline-none focus:border-[#748873] focus:ring-2 focus:ring-[#748873]/15 bg-[#FAF9F6] text-[#252525] placeholder-[#A09D96] pr-10"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#77746F] hover:text-[#252525]"
              >
                {showPassword ? <FaEyeSlash size={14} /> : <FaEye size={14} />}
              </button>
            </div>
          </div>

          {infoMessage && !error && (
            <p className="text-[#4F7355] text-xs bg-[#F0F6F2] border border-[#C2DBC7] p-3 rounded-xl flex items-center gap-2">
              <FaInfoCircle className="shrink-0 text-[#4F7355]" />
              <span>{infoMessage}</span>
            </p>
          )}

          {error && (
            <p className="text-[#9E3D3D] text-xs bg-[#FBF2F2] border border-[#EFCFCF] p-3 rounded-xl flex items-center gap-2">
              <FaInfoCircle className="shrink-0 text-[#9E3D3D]" />
              <span>{error}</span>
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 rounded-xl bg-[#748873] hover:bg-[#5E705D] disabled:opacity-60 text-white font-medium text-sm transition-all shadow-xs"
          >
            {loading ? "Signing in..." : "Sign in"}
          </button>
        </form>

        {role !== "admin" && (
          <p className="text-center text-xs text-[#77746F]">
            Don't have an account?{" "}
            <Link
              to={`/register?role=${role}`}
              className="font-semibold text-[#748873] hover:text-[#5E705D] hover:underline"
            >
              Register as {role === "provider" ? "Provider" : "Customer"}
            </Link>
          </p>
        )}
      </div>
    </div>
  );
}
