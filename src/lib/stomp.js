// src/lib/stomp.js
//
// Spring Boot STOMP-over-SockJS connection.
// SockJS takes an http(s) URL (not ws://) and upgrades internally.
//
// Set in your .env:
//   VITE_WS_BASE_URL=https://your-backend.example.com
// (same host as your API, just without the /api path segment)

import { Client } from "@stomp/stompjs";
import SockJS from "sockjs-client/dist/sockjs";

const WS_BASE = import.meta.env.VITE_WS_BASE_URL;

/**
 * Connects to /ws-connect and subscribes to /topic/room/{roomId}.
 *
 * @param {string} roomId
 * @param {object} handlers
 * @param {(payload: any) => void} [handlers.onMessage] - called with parsed message body
 * @param {() => void} [handlers.onConnect]
 * @param {(err: unknown) => void} [handlers.onError]
 * @param {() => void} [handlers.onDisconnect]
 * @returns {Client} the STOMP client — call `.deactivate()` to disconnect
 */
export function connectToRoom(roomId, handlers = {}) {
  const { onMessage, onConnect, onError, onDisconnect } = handlers;

  const client = new Client({
    webSocketFactory: () => new SockJS(`${WS_BASE}/ws-connect`),
    reconnectDelay: 5000,
    onConnect: () => {
      client.subscribe(`/topic/room/${roomId}`, (message) => {
        if (!onMessage) return;
        try {
          onMessage(JSON.parse(message.body));
        } catch {
          onMessage(message.body);
        }
      });
      onConnect?.();
    },
    onStompError: (frame) => {
      onError?.(frame.headers?.message || "STOMP protocol error");
    },
    onWebSocketError: (err) => {
      onError?.(err);
    },
    onDisconnect: () => {
      onDisconnect?.();
    },
  });

  client.activate();
  return client;
}
