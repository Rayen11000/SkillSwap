// The live connection to the server (Socket.io). It only receives updates; changes go through api.js.
// The login cookie is sent by the browser, like with the API.
import { io } from "socket.io-client";

let socket = null;
let openChat = null; // told again after every reconnect

// handlers: { eventName: function }. Returns a function that closes the connection.
export function connectSocket(handlers) {
  const current = io({ transports: ["websocket", "polling"] });
  socket = current;
  for (const [event, handler] of Object.entries(handlers)) current.on(event, handler);
  current.on("connect", () => current.emit("chat:open", openChat));
  // Not logged in (any more): trying again wouldn't help.
  current.on("connect_error", (error) => {
    if (error.message === "unauthorized") current.disconnect();
  });
  return () => {
    current.removeAllListeners();
    current.disconnect();
    if (socket === current) socket = null;
  };
}

// Before logging out, so the server ending the connection isn't taken for an expired login.
export function closeSocket() {
  if (!socket) return;
  socket.removeAllListeners();
  socket.disconnect();
  socket = null;
}

// Tells the server whose chat is on screen (or null), so it skips notifications for it.
export function setOpenChat(partnerId) {
  openChat = partnerId;
  if (socket && socket.connected) socket.emit("chat:open", partnerId);
}
