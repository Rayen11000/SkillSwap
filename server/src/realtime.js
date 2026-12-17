// Socket.io: pushes updates to open browsers. It never changes data; that goes through the API.
// Rooms: user:<id> (every tab of a user) and session:<sid> (every tab of one login).
// Works with a single server process; several would need the Redis adapter.
import { Server } from "socket.io";
import { getLogin } from "./auth.js";

let io = null;

// Another website can't open a connection with a visitor's cookie: the page must come from this server's own
// address (the Vite dev server keeps it) or from CLIENT_URL. Programs that aren't browsers send no Origin.
function isAllowedOrigin(req) {
  const { origin, host } = req.headers;
  if (!origin) return true;
  try {
    const { host: originHost, origin: cleanOrigin } = new URL(origin);
    return originHost === host || (Boolean(process.env.CLIENT_URL) && cleanOrigin === new URL(process.env.CLIENT_URL).origin);
  } catch {
    return false;
  }
}

export function startRealtime(httpServer) {
  io = new Server(httpServer, {
    serveClient: false,
    maxHttpBufferSize: 10_000,
    allowRequest: (req, done) => done(null, isAllowedOrigin(req)),
  });

  // The same login cookie (JWT + AuthSession row) as the API.
  io.use(async (socket, next) => {
    try {
      const login = await getLogin(socket.request);
      if (!login) return next(new Error("unauthorized"));
      socket.data.userId = login.user._id;
      socket.data.sessionId = login.session._id;
      socket.data.expiresAt = login.session.expiresAt.getTime();
      next();
    } catch {
      next(new Error("unavailable"));
    }
  });

  io.on("connection", (socket) => {
    socket.join([`user:${socket.data.userId}`, `session:${socket.data.sessionId}`]);
    // The person whose chat is on screen, or null. Only used to skip needless message notifications.
    socket.on("chat:open", (partnerId) => {
      socket.data.openChat = typeof partnerId === "string" ? partnerId.slice(0, 64) : null;
    });
  });

  // Logins that expire while a page stays open.
  setInterval(() => {
    for (const socket of io.sockets.sockets.values()) if (socket.data.expiresAt < Date.now()) socket.disconnect(true);
  }, 60_000).unref();
}

export function emitToUser(userId, event, data) {
  if (io) io.to(`user:${userId}`).emit(event, data);
}

// Tells a user's open pages that something they show has changed, so they load it again.
export const dataChanged = (userId) => emitToUser(userId, "data:changed");

export function disconnectUser(userId) {
  if (io) io.in(`user:${userId}`).disconnectSockets(true);
}

export function disconnectSession(sessionId) {
  if (io) io.in(`session:${sessionId}`).disconnectSockets(true);
}

// True when one of the user's tabs shows the chat with `partnerId`.
export function isViewingChat(userId, partnerId) {
  const room = io && io.sockets.adapter.rooms.get(`user:${userId}`);
  if (!room) return false;
  return [...room].some((id) => io.sockets.sockets.get(id)?.data.openChat === partnerId);
}
