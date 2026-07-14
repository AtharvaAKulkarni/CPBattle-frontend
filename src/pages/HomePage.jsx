// src/pages/HomePage.jsx
import { useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { Swords, Zap, Users, Trophy, LogOut, Flame, ArrowRight } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../components/Toast";
import { createRoom, joinRoom } from "../api/room";
import RatingBar from "../components/RatingBar";
import CreateBattleModal from "../components/CreateBattleModal";
import { DuelLoader, ClashSpinner } from "../components/BattleLoaders";

const QUICK_MODES = [
  {
    icon: Zap,
    title: "1v1 Duel",
    desc: "Instant matchmaking against a rival near your rating.",
    accent: "#FF6A3D",
  },
  {
    icon: Users,
    title: "Team Battle",
    desc: "Squad up, 3v3, first team to solve all problems wins.",
    accent: "#4169E1",
  },
  {
    icon: Trophy,
    title: "Tournament",
    desc: "Bracket-style knockout. Climb to the finals.",
    accent: "#AA00AA",
  },
];

const LEADERBOARD_PREVIEW = [
  { rank: 1, handle: "tourist", rating: 3823, color: "#FF3030" },
  { rank: 2, handle: "jiangly", rating: 3760, color: "#FF3030" },
  { rank: 3, handle: "Um_nik", rating: 3646, color: "#FF3030" },
  { rank: 4, handle: "Benq", rating: 3512, color: "#FF3030" },
];

export default function HomePage() {
  const [joinRoomId, setJoinRoomId] = useState("");
  const { user, token, isAuthenticated, logout } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [showBattleModal, setShowBattleModal] = useState(false);
  const [isCreatingRoom, setIsCreatingRoom] = useState(false);
  const [isJoiningRoom, setIsJoiningRoom] = useState(false);
  // "connecting" covers the brief moment after a room is created/joined,
  // right before navigate() swaps the page out — this is what shows the
  // full-screen DuelLoader.
  const [connecting, setConnecting] = useState(false);

  if (!isAuthenticated) {

    return <Navigate to="/login" replace />;
  }

  async function handleCreateRoom(ratings) {
    setIsCreatingRoom(true);
    try {
      const roomId = await createRoom(ratings, token);
      setShowBattleModal(false);
      showToast("Room created. Connecting...", "success");
      setConnecting(true);
      navigate(`/room/${roomId}`);
    } catch (err) {
      showToast(err.message, "error");
    } finally {
      setIsCreatingRoom(false);
    }
  }
  async function handleJoinRoom() {
    if (!joinRoomId.trim()) {
      showToast("Enter a room id", "error");
      return;
    }

    setIsJoiningRoom(true);
    try {
      await joinRoom(joinRoomId.trim(), token);

      showToast("Joined room successfully", "success");
      setConnecting(true);
      navigate(`/room/${joinRoomId}`);
    } catch (err) {
      showToast(err.message, "error");
    } finally {
      setIsJoiningRoom(false);
    }
  }

  const totalBattles =
    (user.battlesWon ?? 0) + (user.battlesLost ?? 0) + (user.battlesTied ?? 0);
  const winRate = ((user.battlesWon ?? 0) * 100 / Math.max(1, totalBattles)).toFixed(1);

  return (
    <div className="min-h-screen w-full bg-[#0A0E17] text-[#E5E9F0] antialiased">
      {/* Nav */}
      <nav className="sticky top-0 z-10 flex items-center justify-between px-6 sm:px-10 py-4 border-b border-[#1F2937] bg-[#0A0E17]/90 backdrop-blur">
        <div className="flex items-center gap-2">
          <Swords size={20} className="text-[#FF6A3D]" />
          <span className="font-['Space_Grotesk',sans-serif] font-bold text-lg tracking-tight">
            CPBattle
          </span>
        </div>

        <div className="flex items-center gap-3 sm:gap-4">
          <div className="hidden sm:flex items-center gap-2 bg-[#121826] border border-[#1F2937] rounded-full pl-3 pr-1 py-1">
            <span className="font-mono text-sm text-[#E5E9F0]">
              {user?.username || "handle"}
            </span>
            
          </div>
          <button
            onClick={logout}
            className="flex items-center gap-1.5 text-sm font-mono text-[#8B95A7] hover:text-[#E5E9F0] transition-colors"
          >
            <LogOut size={15} />
            <span className="hidden sm:inline">Log out</span>
          </button>
        </div>
      </nav>

      {/* Hero */}
      <section className="px-6 sm:px-10 pt-16 sm:pt-24 pb-12 max-w-6xl mx-auto">
        <div className="grid lg:grid-cols-2 gap-10 lg:gap-16 items-stretch">
          {/* Left */}
          <div className="flex flex-col justify-center">
            <p className="font-mono text-xs uppercase tracking-[0.25em] text-[#8B95A7] mb-4 flex items-center gap-2">
              <Flame size={13} className="text-[#FF6A3D]" />
              Live matchmaking open
            </p>

            <h1 className="font-['Space_Grotesk',sans-serif] text-4xl sm:text-6xl font-bold leading-[1.05] mb-6">
              Prove it in
              <br />
              real time.
            </h1>

            <p className="text-[#8B95A7] max-w-md mb-10 leading-relaxed">
              Welcome back,{" "}
              <span className="text-[#E5E9F0] font-mono">
                {user?.handle}
              </span>
              . Pick a mode and get matched with an opponent in seconds.
            </p>

            <div>
              <button
                onClick={() => setShowBattleModal(true)}
                disabled={isCreatingRoom}
                className="inline-flex items-center gap-2 bg-[#FF6A3D] hover:bg-[#FF7D57] disabled:opacity-70 disabled:cursor-not-allowed text-[#0A0E17] font-mono font-semibold text-sm rounded-lg px-8 py-3 transition-colors"
              >
                {isCreatingRoom ? (
                  <>
                    <ClashSpinner size={14} />
                    Creating...
                  </>
                ) : (
                  <>
                    Create a battleground
                    <ArrowRight size={15} />
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Player profile card */}
          <div className="bg-[#121826] border border-[#1F2937] rounded-xl p-6 sm:p-7 flex flex-col">
            <h2 className="text-lg font-['Space_Grotesk',sans-serif] font-semibold mb-6">
              Player Profile
            </h2>

            <dl className="flex flex-col divide-y divide-[#1F2937]">
              <div className="flex items-center justify-between py-3 first:pt-0">
                <dt className="text-sm text-[#8B95A7]">Username</dt>
                <dd className="font-mono text-sm">{user.username}</dd>
              </div>

              <div className="flex items-center justify-between py-3">
                <dt className="text-sm text-[#8B95A7]">Battles Won</dt>
                <dd className="font-mono text-sm font-semibold text-green-400">{user.battlesWon}</dd>
              </div>

              <div className="flex items-center justify-between py-3">
                <dt className="text-sm text-[#8B95A7]">Battles Lost</dt>
                <dd className="font-mono text-sm font-semibold text-red-400">{user.battlesLost}</dd>
              </div>

              <div className="flex items-center justify-between py-3">
                <dt className="text-sm text-[#8B95A7]">Battles Tied</dt>
                <dd className="font-mono text-sm font-semibold text-yellow-400">{user.battlesTied}</dd>
              </div>

              <div className="flex items-center justify-between py-3">
                <dt className="text-sm text-[#8B95A7]">Total Battles</dt>
                <dd className="font-mono text-sm">{totalBattles}</dd>
              </div>

              <div className="flex items-center justify-between py-3 last:pb-0">
                <dt className="text-sm text-[#8B95A7]">Win Rate</dt>
                <dd className="font-mono text-sm font-semibold text-[#FF6A3D]">{winRate}%</dd>
              </div>
            </dl>
          </div>
        </div>
      </section>

      {/* Join room */}
      <section className="px-6 sm:px-10 max-w-6xl mx-auto">
        <div className="bg-[#121826] border border-[#1F2937] rounded-xl p-5 sm:p-6 flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          <div className="flex-1">
            <p className="font-mono text-xs uppercase tracking-[0.2em] text-[#8B95A7] mb-2 sm:mb-0 sm:hidden">
              Have a room code?
            </p>
            <input
              value={joinRoomId}
              onChange={(e) => setJoinRoomId(e.target.value)}
              placeholder="Enter battlefield ID"
              className="w-full bg-[#0A0E17] border border-[#1F2937] rounded-lg px-4 py-3 font-mono text-sm outline-none focus:border-[#4169E1] transition-colors"
            />
          </div>

          <button
            onClick={handleJoinRoom}
            disabled={isJoiningRoom}
            className="shrink-0 inline-flex items-center justify-center gap-2 bg-[#4169E1] hover:bg-[#5A7CF2] disabled:opacity-70 disabled:cursor-not-allowed px-6 py-3 rounded-lg font-mono font-semibold text-sm transition-colors"
          >
            {isJoiningRoom ? (
              <>
                <ClashSpinner size={14} />
                Joining...
              </>
            ) : (
              "Join the Battle"
            )}
          </button>
        </div>
      </section>

      {showBattleModal && (
        <CreateBattleModal
          onClose={() => setShowBattleModal(false)}
          onCreate={handleCreateRoom}
          isSubmitting={isCreatingRoom}
        />
      )}

      {/* Full-screen matchmaking beat: shown for the moment between a
          successful create/join and the route swap to /room/:id */}
      {connecting && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0A0E17]/95 backdrop-blur-sm">
          <DuelLoader label="Connecting to battlefield" />
        </div>
      )}

      <div className="px-6 sm:px-10 max-w-5xl mx-auto mt-14">
        <RatingBar className="h-[2px] opacity-30" />
      </div>

      {/* Quick modes */}
      <section className="px-6 sm:px-10 py-16 max-w-5xl mx-auto">
        <h2 className="font-['Space_Grotesk',sans-serif] text-xl font-bold mb-6">
          Choose your mode
        </h2>
        <div className="grid sm:grid-cols-3 gap-4">
          {QUICK_MODES.map(({ icon: Icon, title, desc, accent }) => (
            <button
              key={title}
              className="text-left bg-[#121826] border border-[#1F2937] rounded-xl p-5 flex flex-col hover:border-[#2D3748] hover:-translate-y-0.5 transition-all"
            >
              <div
                className="w-9 h-9 rounded-lg flex items-center justify-center mb-4"
                style={{ backgroundColor: `${accent}1F` }}
              >
                <Icon size={18} style={{ color: accent }} />
              </div>
              <h3 className="font-mono font-semibold text-sm mb-1.5">{title}</h3>
              <p className="text-sm text-[#8B95A7] leading-relaxed">{desc}</p>
            </button>
          ))}
        </div>
      </section>

      {/* Leaderboard preview */}
      <section className="px-6 sm:px-10 py-16 max-w-5xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <h2 className="font-['Space_Grotesk',sans-serif] text-xl font-bold">
            Top of the ladder
          </h2>
          <span className="text-sm font-mono text-[#8B95A7]">this season</span>
        </div>
        <div className="bg-[#121826] border border-[#1F2937] rounded-xl overflow-hidden">
          {LEADERBOARD_PREVIEW.map((row, i) => (
            <div
              key={row.handle}
              className={[
                "flex items-center justify-between px-5 py-3.5 text-sm font-mono",
                i !== LEADERBOARD_PREVIEW.length - 1 ? "border-b border-[#1F2937]" : "",
              ].join(" ")}
            >
              <div className="flex items-center gap-4">
                <span className="text-[#4B5568] w-4 text-right tabular-nums">{row.rank}</span>
                <span className="text-[#E5E9F0]">{row.handle}</span>
              </div>
              <span style={{ color: row.color }} className="font-semibold tabular-nums">
                {row.rating}
              </span>
            </div>
          ))}
        </div>
      </section>

      <footer className="px-6 sm:px-10 py-8 border-t border-[#1F2937] text-center">
        <p className="font-mono text-xs text-[#4B5568]">
          © {new Date().getFullYear()} CPBattle. Not affiliated with Codeforces.
        </p>
      </footer>
    </div>
  );
}