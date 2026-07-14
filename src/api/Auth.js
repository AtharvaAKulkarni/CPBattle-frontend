// src/api/auth.js
//
// Set VITE_API_BASE_URL in your .env file, e.g.:
//   VITE_API_BASE_URL=https://your-backend.example.com/api
//
// Both endpoints are expected to accept { handle, password } and
// respond with { token, user } on success.

const API_BASE = import.meta.env.VITE_API_BASE_URL;

async function authRequest(path, { username, password }) {
  const res = await fetch(`${API_BASE}${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username, password }),
  });

  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    throw new Error(data?.message || "Something went wrong. Please try again.");
  }

  // Expecting { token: string, user: { handle, rating, ... } }
  return data;
}

export function loginUser(username, password) {
  return authRequest("public/login", { username , password });
}

export function registerUser(username, password) {
  return authRequest("public/sign-up", { username, password });
}

export async function getUser(token) {
    const res = await fetch(`${API_BASE}user`, {
        headers: {
            Authorization: `Bearer ${token}`
        }
    });

    if (!res.ok) {
        throw new Error("Failed to fetch user");
    }

    return await res.json();
}