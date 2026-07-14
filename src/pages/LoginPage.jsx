// src/pages/LoginPage.jsx
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Swords, Lock, User, Loader2 } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../components/Toast";
import RatingBar from "../components/RatingBar";

export default function LoginPage() {
  const [mode, setMode] = useState("login"); // "login" | "register"
  const [username, setusername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const { login, register } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const isLogin = mode === "login";

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");

    if (!username.trim() || !password) {
      setError("Both fields are required.");
      return;
    }

    setSubmitting(true);
    try {
      if (isLogin) {
        await login(username.trim(), password);
      } else {
        await register(username.trim(), password);
      }
      showToast("Codeforces handle verified and redirect to home page", "success");
      navigate("/");
    } catch (err) {
      setError(err.message || "Authentication failed. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen w-full bg-[#0A0E17] text-[#E5E9F0] flex">
      {/* Left branding panel */}
      <div className="hidden lg:flex lg:w-1/2 relative flex-col justify-between p-12 bg-[#0D1220] border-r border-[#1F2937] overflow-hidden">
        <div className="flex items-center gap-2">
          <Swords size={22} className="text-[#FF6A3D]" />
          <span className="font-['Space_Grotesk',sans-serif] font-bold text-lg tracking-tight">
            CPBattle
          </span>
        </div>

        <div className="max-w-md">
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-[#8B95A7] mb-4">
            Rank up, live
          </p>
          <h1 className="font-['Space_Grotesk',sans-serif] text-4xl font-bold leading-[1.1] mb-6">
            Every duel moves
            <br />
            your rating.
          </h1>
          <RatingBar className="h-2 mb-4" />
          <p className="font-mono text-sm text-[#8B95A7] leading-relaxed">
            gray → green → cyan → blue → purple → orange → red.
            Sign in with your Codeforces handle and start climbing.
          </p>
        </div>

        <p className="font-mono text-xs text-[#4B5568]">
          © {new Date().getFullYear()} CPBattle. Not affiliated with Codeforces.
        </p>
      </div>

      {/* Right form panel */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-6 sm:p-12">
        <div className="w-full max-w-sm">
          <div className="lg:hidden flex items-center gap-2 mb-8 justify-center">
            <Swords size={20} className="text-[#FF6A3D]" />
            <span className="font-['Space_Grotesk',sans-serif] font-bold text-lg">
              CPBattle
            </span>
          </div>

          {/* Mode toggle */}
          <div className="flex rounded-lg bg-[#121826] border border-[#1F2937] p-1 mb-8">
            {["login", "register"].map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => {
                  setMode(m);
                  setError("");
                }}
                className={[
                  "flex-1 py-2 rounded-md text-sm font-mono font-medium transition-colors",
                  mode === m
                    ? "bg-[#FF6A3D] text-[#0A0E17]"
                    : "text-[#8B95A7] hover:text-[#E5E9F0]",
                ].join(" ")}
              >
                {m === "login" ? "Log in" : "Register"}
              </button>
            ))}
          </div>

          <h2 className="font-['Space_Grotesk',sans-serif] text-2xl font-bold mb-1">
            {isLogin ? "Welcome back" : "Create your account"}
          </h2>
          <p className="text-sm text-[#8B95A7] mb-8">
            {isLogin
              ? "Log in with your Codeforces handle to enter the arena."
              : "Register with your Codeforces handle to start battling."}
          </p>

          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            <div>
              <label
                htmlFor="handle"
                className="block text-xs font-mono uppercase tracking-wide text-[#8B95A7] mb-1.5"
              >
                Codeforces handle
              </label>
              <div className="relative">
                <User
                  size={16}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-[#4B5568]"
                />
                <input
                  id="handle"
                  type="text"
                  autoComplete="username"
                  value={username}
                  onChange={(e) => setusername(e.target.value)}
                  placeholder="Enter your Codeforces handle"
                  className="w-full bg-[#121826] border border-[#1F2937] rounded-lg py-2.5 pl-10 pr-3 text-sm font-mono placeholder:text-[#4B5568] focus:outline-none focus:ring-2 focus:ring-[#FF6A3D]/50 focus:border-[#FF6A3D]/50 transition-shadow"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="password"
                className="block text-xs font-mono uppercase tracking-wide text-[#8B95A7] mb-1.5"
              >
                Password
              </label>
              <div className="relative">
                <Lock
                  size={16}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-[#4B5568]"
                />
                <input
                  id="password"
                  type="password"
                  autoComplete={isLogin ? "current-password" : "new-password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter password"
                  className="w-full bg-[#121826] border border-[#1F2937] rounded-lg py-2.5 pl-10 pr-3 text-sm font-mono placeholder:text-[#4B5568] focus:outline-none focus:ring-2 focus:ring-[#FF6A3D]/50 focus:border-[#FF6A3D]/50 transition-shadow"
                />
              </div>
            </div>

            {error && (
              <p className="text-sm font-mono text-[#F0B9B9] bg-[#2A1010] border border-[#7A1F1F]/50 rounded-lg px-3 py-2">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full flex items-center justify-center gap-2 bg-[#FF6A3D] hover:bg-[#FF7D57] disabled:opacity-60 disabled:cursor-not-allowed text-[#0A0E17] font-mono font-semibold text-sm rounded-lg py-2.5 transition-colors"
            >
              {submitting && <Loader2 size={16} className="animate-spin" />}
              {isLogin ? "Log in" : "Create account"}
            </button>
          </form>

          <RatingBar className="h-[2px] mt-8 opacity-40" />
        </div>
      </div>
    </div>
  );
}