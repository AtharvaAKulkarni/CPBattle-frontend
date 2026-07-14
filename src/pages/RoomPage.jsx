// src/pages/RoomPage.jsx
import { useEffect, useRef, useState } from "react";
import { useParams, Navigate, useNavigate } from "react-router-dom";
import { Loader2, Swords, AlertCircle, Trophy } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../components/Toast";
import { connectToRoom } from "../lib/stomp";
import RatingBar from "../components/RatingBar";
import { getRoomEvents, startRoom, getRoom, getLeaderboard } from "../api/room";
import { getUser } from "../api/auth";

export default function RoomPage() {
    const { roomId } = useParams();
    const { token, isAuthenticated, updateUser } = useAuth();
    const { showToast } = useToast();
    const [status, setStatus] = useState("connecting"); // connecting | connected | error
    const [error, setError] = useState("");
    const [messages, setMessages] = useState([]);
    const [room, setRoom] = useState(null);
    const clientRef = useRef(null);
    const [timeLeft, setTimeLeft] = useState("");
    const [leaderboard, setLeaderboard] = useState([]);
    const navigate = useNavigate();
    const timerRef = useRef(null);
    useEffect(() => {
        if (!roomId) return;

        let client;

        async function initializeRoom() {
            try {
                const roomRes = await getRoom(roomId, token);
                const roomData = await roomRes.json();

                setRoom(roomData);

                if (roomData.status === "RUNNING") {
                    const eventRes = await getRoomEvents(roomId, token);
                    const eventData = await eventRes.json();
                    setMessages(eventData ?? []);
                }
                else if (roomData.status === "ENDED") {
                    const leaderboardRes = await getLeaderboard(roomId, token);
                    const leaderboardData = await leaderboardRes.json();
                    setLeaderboard(leaderboardData);
                }

                // Connect WebSocket
                client = connectToRoom(roomId, {
                    onConnect: async () => {
                        setStatus("connected")
                        const res = await getRoomEvents(roomId, token);
                        const data = await res.json();
                        setMessages(data ?? []);
                    },

                    onMessage: async (message) => {
                        console.log("Socket Message:", message);

                        switch (message.type) {

                            case "ROOM_UPDATE":
                                setRoom(message.payload);
                                break;

                            case "ROOM_EVENT":
                                setMessages(prev => [...prev, message.payload]);
                                break;

                            case "LEADERBOARD_UPDATE":
                                setLeaderboard(message.payload);
                                try {
                                    const updatedUser = await getUser(token);
                                    updateUser(updatedUser); // Updates AuthContext + localStorage
                                } catch (err) {
                                    console.error("Failed to refresh user:", err);
                                }
                                break;

                            default:
                                console.warn("Unknown socket message:", message);
                        }
                    },

                    onError: (err) => {
                        setStatus("error");
                        setError(typeof err === "string" ? err : "Connection error.");
                    },

                    onDisconnect: () => setStatus("connecting"),
                });

                clientRef.current = client;

            } catch (err) {
                setStatus("error");
                setError("Failed to load room. " + err.message);
            }
        }

        initializeRoom();

        return () => {
            client?.deactivate();
        };
    }, [roomId, token]);

    useEffect(() => {
        if (!room?.endTime) return;

        const updateTimer = () => {
            const remaining =
                new Date(room.endTime).getTime() - Date.now();

            if (remaining <= 0) {
                setTimeLeft("00:00:00");

                clearInterval(timerRef.current);
                timerRef.current = null;

                return;
            }

            const hours = Math.floor(remaining / (1000 * 60 * 60));
            const minutes = Math.floor((remaining % (1000 * 60 * 60)) / (1000 * 60));
            const seconds = Math.floor((remaining % (1000 * 60)) / 1000);

            setTimeLeft(
                `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`
            );
        };

        updateTimer();

        timerRef.current = setInterval(updateTimer, 1000);

        return () => {
            clearInterval(timerRef.current);
            timerRef.current = null;
        };
    }, [room]);

    // Fetch the final leaderboard once the room ends
    useEffect(() => {
        if (room?.status !== "ENDED") return;

        showToast("Room has ended!", "success");

    }, [room, roomId, token, showToast]);

    async function handleStartRoom() {
        try {
            await startRoom(roomId, token);
            console.log("Room started successfully");
        } catch (err) {
            showToast("Only Host can start the Contest", "failure");
            console.error("Failed to start room:", err);
        }
    }

    if (!isAuthenticated) {
        return <Navigate to="/login" replace />;
    }
    useEffect(() => {
        if (leaderboard.length === 0) return;

        clearInterval(timerRef.current);
        timerRef.current = null;

        setTimeLeft("00:00:00");

        showToast("Contest has ended!", "success");
    }, [leaderboard, showToast]);

    if (!room) {
        return (
            <div className="min-h-screen w-full bg-[#0A0E17] text-[#E5E9F0] flex items-center justify-center">
                <Loader2 className="animate-spin" size={28} />
            </div>
        );
    }

    // Contest page (RUNNING or ENDED)
    if (room.status === "RUNNING" || room.status === "ENDED") {
        return (
            <div className="min-h-screen w-full bg-[#0A0E17] text-[#E5E9F0]">
                <div className="min-h-screen w-full bg-[#0A0E17] text-[#E5E9F0]">
                    <div className="px-6 sm:px-10 py-6 border-b border-[#1F2937]">
                        <div className="flex items-center gap-2">
                            <Swords size={18} className="text-[#FF6A3D]" />
                            <span className="font-['Space_Grotesk',sans-serif] font-bold">
                                CPBattle
                            </span>
                        </div>
                    </div>

                    <div className="max-w-6xl mx-auto px-6 py-10">

                        <h1 className="text-3xl font-bold text-center mb-8">
                            Contest Started 🚀
                        </h1>

                        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)] gap-6 items-start">

                            {/* LEFT COLUMN: Messages (top) + Leaderboard (bottom) */}
                            <div className="flex flex-col gap-6">
                                {leaderboard.length === 0 && (
                                    <div className="bg-[#121826] border border-[#1F2937] rounded-xl p-6">
                                        <h2 className="text-xl font-semibold mb-4">
                                            Room Events
                                        </h2>
                                        <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
                                            {messages.length === 0 ? (
                                                <p className="text-sm text-[#4B5568] font-mono">No events yet.</p>
                                            ) : (
                                                messages.map((m, i) => (
                                                    <div key={i} className="text-sm font-mono">
                                                        {m.eventType === "USER_JOINED" && (
                                                            <span>🟢 <strong>{m.payload}</strong> joined the room</span>
                                                        )}

                                                        {m.eventType === "USER_LEFT" && (
                                                            <span>🔴 <strong>{m.payload}</strong> left the room</span>
                                                        )}

                                                        {m.eventType === "MATCH_STARTED" && (
                                                            <span>⚔️ Match started</span>
                                                        )}

                                                        {m.eventType === "MATCH_ENDED" && (
                                                            <span>🏁 Match ended</span>
                                                        )}
                                                    </div>
                                                ))
                                            )}
                                        </div>
                                    </div>
                                )}
                                {/* Leaderboard */}
                                <div className="bg-[#121826] border border-[#1F2937] rounded-xl p-6">
                                    <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
                                        <Trophy size={18} className="text-[#FF6A3D]" />
                                        Leaderboard
                                    </h2>

                                    {leaderboard.length === 0 ? (
                                        <p className="text-sm text-[#4B5568] font-mono">
                                            Leaderboard will appear once the contest ends.
                                        </p>
                                    ) : (
                                        <div className="space-y-2">
                                            {leaderboard.map((player, i) => (
                                                <div
                                                    key={player.username}
                                                    className="flex items-center justify-between bg-[#1B2333] border border-[#2B3648] rounded-lg px-4 py-2"
                                                >
                                                    <div className="flex items-center gap-3">
                                                        <span className="text-sm font-mono text-[#8B95A7] w-5">
                                                            {i + 1}
                                                        </span>
                                                        <span className="font-medium">
                                                            {player.username}
                                                        </span>
                                                    </div>

                                                    <span className="font-mono text-[#FF6A3D] font-semibold">
                                                        {player.score}
                                                    </span>
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                </div>

                            </div>

                            {/* RIGHT COLUMN: Room info (timer, participants, problems) */}
                            <div className="flex flex-col gap-6">

                                <div className="bg-[#1B2333] border border-[#2B3648] rounded-lg px-6 py-3">
                                    <p className="text-sm text-[#8B95A7] text-center">
                                        Time Remaining
                                    </p>
                                    <p className="text-3xl font-mono font-bold text-[#FF6A3D] text-center">
                                        {timeLeft}
                                    </p>
                                </div>

                                {/* Participants */}
                                <div className="bg-[#121826] border border-[#1F2937] rounded-xl p-6">
                                    <h2 className="text-xl font-semibold mb-4">
                                        Participants
                                    </h2>

                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                        {room.participants.map((participant) => (
                                            <div
                                                key={participant.id}
                                                className="bg-[#1B2333] rounded-lg p-4 border border-[#2B3648]"
                                            >
                                                <p className="font-semibold text-lg">
                                                    {participant.username}
                                                </p>

                                                <p className="text-sm text-[#8B95A7]">
                                                    ID: {participant.id}
                                                </p>
                                            </div>
                                        ))}
                                    </div>
                                </div>

                                {/* Questions */}
                                <div className="bg-[#121826] border border-[#1F2937] rounded-xl p-6">
                                    <h2 className="text-xl font-semibold mb-4">
                                        Problems
                                    </h2>

                                    <div className="flex flex-wrap gap-4">
                                        {room.questions.map((question) => (
                                            <a
                                                key={question.id}
                                                href={`https://codeforces.com/problemset/problem/${question.contestId}/${question.index}`}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="bg-[#FF6A3D] hover:bg-[#ff7d57] text-white px-5 py-3 rounded-lg transition font-medium"
                                            >
                                                {question.name}
                                            </a>
                                        ))}
                                    </div>
                                </div>

                            </div>
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen w-full bg-[#0A0E17] text-[#E5E9F0]">
            <div className="px-6 sm:px-10 py-6 border-b border-[#1F2937]">
                <div className="flex items-center gap-2">
                    <Swords size={18} className="text-[#FF6A3D]" />
                    <span className="font-['Space_Grotesk',sans-serif] font-bold">CPBattle</span>
                </div>
            </div>

            <div className="max-w-2xl mx-auto px-6 py-16 text-center">
                <p className="font-mono text-xs uppercase tracking-[0.2em] text-[#8B95A7] mb-2">
                    Room
                </p>
                <h1 className="font-['Space_Grotesk',sans-serif] text-2xl font-bold mb-6 break-all">
                    {roomId}
                </h1>

                <RatingBar className="h-[2px] mb-8 opacity-40" />

                {status === "connecting" && (
                    <div className="flex items-center justify-center gap-2 text-[#8B95A7] font-mono text-sm">
                        <Loader2 size={16} className="animate-spin" />
                        Connecting to room...
                    </div>
                )}

                {status === "error" && (
                    <div className="flex items-center justify-center gap-2 text-[#F0B9B9] font-mono text-sm bg-[#2A1010] border border-[#7A1F1F]/50 rounded-lg px-4 py-3">
                        <AlertCircle size={16} />
                        {error || "Something went wrong connecting to the room."}
                    </div>
                )}

                {status === "connected" && (
                    <div className="text-left">
                        <p className="text-sm font-mono text-[#3FCC77] mb-4 text-center">
                            Connected. Waiting for opponents...
                        </p>
                        <div className="bg-[#121826] border border-[#1F2937] rounded-xl p-4 space-y-2 min-h-[120px]">
                            {messages.length === 0 ? (
                                <p className="text-sm text-[#4B5568] font-mono">No events yet.</p>
                            ) : (
                                messages.map((m, i) => (
                                    <div key={i} className="text-sm font-mono">
                                        {m.eventType === "USER_JOINED" && (
                                            <span>🟢 <strong>{m.payload}</strong> joined the room</span>
                                        )}

                                        {m.eventType === "USER_LEFT" && (
                                            <span>🔴 <strong>{m.payload}</strong> left the room</span>
                                        )}

                                        {m.eventType === "MATCH_STARTED" && (
                                            <span>⚔️ Match started</span>
                                        )}

                                        {m.eventType === "MATCH_ENDED" && (
                                            <span>🏁 Match ended</span>
                                        )}
                                    </div>
                                ))
                            )}
                        </div>
                        <button onClick={handleStartRoom}>Start Room</button>
                    </div>
                )}
            </div>
        </div>
    );
}