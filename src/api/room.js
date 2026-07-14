// src/api/room.js
//
// Uses the same VITE_API_BASE_URL as auth.js.
// POST /room/create-room
//   headers: Authorization: Bearer <token>
//   body:    { ratings: number[] }
//   returns: roomId as a plain string (not JSON)

const API_BASE = import.meta.env.VITE_API_BASE_URL;

export async function createRoom(ratings, token) {
  const res = await fetch(`${API_BASE}room/create-room`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ ratings }),
  });

  const raw = await res.text();

  if (!res.ok) {
    throw new Error(raw || "Failed to create room.");
  }

  // Some backends return a bare string like: roomId
  // others return a JSON-encoded string like: "roomId"
  // Strip surrounding quotes either way.
  return raw.replace(/^"(.*)"$/, "$1").trim();
}

export async function joinRoom(roomId, token) {
  const res = await fetch(`${API_BASE}room/join-room/${roomId}`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  const msg = await res.text();

  if (!res.ok) {
    throw new Error(msg || "Unable to join room");
  }

  return msg;
}

export async function getRoomEvents(roomId, token) {
    const res=await fetch(`${API_BASE}room/${roomId}/events`, {
        method: "GET",
        headers:{
            Authorization: `Bearer ${token}`,
        },
    });
    return res;
}

export async function startRoom(roomId, token){
  const res=await fetch(`${API_BASE}room/${roomId}/start`, {
    method:"GET",
    headers:{
      Authorization: `Bearer ${token}`
    }
  }) 
  if (!res.ok) {
    const error = await res.text();
    throw new Error(error || "Failed to start room");
  }

  return res;
}

export async function getRoom(roomId, token){
  const res=await fetch(`${API_BASE}room/${roomId}`, {
    method:"GET",
    headers:{
      Authorization: `Bearer ${token}`
    }
  }) 
  if (!res.ok) {
    const error = await res.text();
    throw new Error(error || "Failed to start room");
  }

  return res;
}

export async function getLeaderboard(roomId, token) {
    const res=await fetch(`${API_BASE}room/${roomId}/leaderboard`, {
        method: "GET",
        headers:{
            Authorization: `Bearer ${token}`,
        },
    });
    return res;
}