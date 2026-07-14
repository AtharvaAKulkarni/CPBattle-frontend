// src/components/CreateBattleModal.jsx
import { useState } from "react";
import { X, Loader2, ChevronLeft, Swords } from "lucide-react";
import RatingBar from "./RatingBar";

const DEFAULT_RATING = 800;
const MIN_RATING = 800;
const MAX_RATING = 3500;
const RATING_STEP = 100;

export default function CreateBattleModal({ onClose, onCreate }) {
  const [step, setStep] = useState(1);
  const [count, setCount] = useState(3);
  const [ratings, setRatings] = useState([]);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  function goToRatings() {
    const n = Number(count);
    if (!n || n < 1 || n > 10) {
      setError("Choose between 1 and 10 questions.");
      return;
    }
    setError("");
    setRatings(Array.from({ length: n }, () => DEFAULT_RATING));
    setStep(2);
  }

  function updateRating(index, value) {
    setRatings((prev) => {
      const next = [...prev];
      next[index] = Number(value);
      return next;
    });
  }

  async function handleCreateRoom() {
    setError("");
    setSubmitting(true);
    try {
      await onCreate(ratings);
    } catch (err) {
      setError(err.message || "Failed to create room. Please try again.");
      setSubmitting(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/70 backdrop-blur-sm"
        onClick={submitting ? undefined : onClose}
      />

      {/* Modal panel */}
      <div className="relative w-full max-w-md bg-[#121826] border border-[#1F2937] rounded-2xl shadow-2xl overflow-hidden">
        <RatingBar className="h-1" />

        <div className="p-6">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-2">
              {step === 2 && (
                <button
                  onClick={() => setStep(1)}
                  disabled={submitting}
                  className="text-[#8B95A7] hover:text-[#E5E9F0] transition-colors disabled:opacity-40"
                  aria-label="Back"
                >
                  <ChevronLeft size={18} />
                </button>
              )}
              <Swords size={16} className="text-[#FF6A3D]" />
              <h2 className="font-['Space_Grotesk',sans-serif] font-bold text-lg">
                Create battle
              </h2>
            </div>
            <button
              onClick={onClose}
              disabled={submitting}
              className="text-[#8B95A7] hover:text-[#E5E9F0] transition-colors disabled:opacity-40"
              aria-label="Close"
            >
              <X size={18} />
            </button>
          </div>

          {step === 1 && (
            <div className="space-y-5">
              <div>
                <label
                  htmlFor="count"
                  className="block text-xs font-mono uppercase tracking-wide text-[#8B95A7] mb-1.5"
                >
                  Number of questions
                </label>
                <input
                  id="count"
                  type="number"
                  min={1}
                  max={10}
                  value={count}
                  onChange={(e) => setCount(e.target.value)}
                  className="w-full bg-[#0A0E17] border border-[#1F2937] rounded-lg py-2.5 px-3 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-[#FF6A3D]/50 focus:border-[#FF6A3D]/50 transition-shadow"
                />
                <p className="text-xs text-[#4B5568] mt-1.5">Between 1 and 10.</p>
              </div>

              {error && (
                <p className="text-sm font-mono text-[#F0B9B9] bg-[#2A1010] border border-[#7A1F1F]/50 rounded-lg px-3 py-2">
                  {error}
                </p>
              )}

              <button
                onClick={goToRatings}
                className="w-full bg-[#FF6A3D] hover:bg-[#FF7D57] text-[#0A0E17] font-mono font-semibold text-sm rounded-lg py-2.5 transition-colors"
              >
                Next
              </button>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-5">
              <div className="max-h-72 overflow-y-auto space-y-3 pr-1 -mr-1">
                {ratings.map((rating, i) => (
                  <div key={i}>
                    <label
                      htmlFor={`rating-${i}`}
                      className="block text-xs font-mono uppercase tracking-wide text-[#8B95A7] mb-1.5"
                    >
                      Question {i + 1} rating
                    </label>
                    <input
                      id={`rating-${i}`}
                      type="number"
                      min={MIN_RATING}
                      max={MAX_RATING}
                      step={RATING_STEP}
                      value={rating}
                      onChange={(e) => updateRating(i, e.target.value)}
                      className="w-full bg-[#0A0E17] border border-[#1F2937] rounded-lg py-2.5 px-3 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-[#FF6A3D]/50 focus:border-[#FF6A3D]/50 transition-shadow"
                    />
                  </div>
                ))}
              </div>

              {error && (
                <p className="text-sm font-mono text-[#F0B9B9] bg-[#2A1010] border border-[#7A1F1F]/50 rounded-lg px-3 py-2">
                  {error}
                </p>
              )}

              <button
                onClick={handleCreateRoom}
                disabled={submitting}
                className="w-full flex items-center justify-center gap-2 bg-[#FF6A3D] hover:bg-[#FF7D57] disabled:opacity-60 disabled:cursor-not-allowed text-[#0A0E17] font-mono font-semibold text-sm rounded-lg py-2.5 transition-colors"
              >
                {submitting && <Loader2 size={16} className="animate-spin" />}
                Create room
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
