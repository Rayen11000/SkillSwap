// Every call to the SkillSwap API lives here. Plain async functions (no hooks).
// In development Vite forwards /api to the Express server (see vite.config.js).
// Login is a cookie the browser sends automatically; errors carry the HTTP status (401 = logged out)
// and sometimes a code ("premium_required", "limit_reached").

async function call(path, method = "GET", body) {
  // FormData (a photo upload) sets its own Content-Type; the server checks the custom header instead of JSON.
  const isForm = body instanceof FormData;
  let headers;
  if (isForm) headers = { "X-Requested-With": "SkillSwap" };
  else if (body) headers = { "Content-Type": "application/json" };
  let response;
  try {
    response = await fetch(`/api${path}`, {
      method,
      headers,
      body: isForm ? body : body && JSON.stringify(body),
    });
  } catch {
    throw Object.assign(new Error("Can't reach the server. Check your connection and try again."), { status: 0 });
  }
  const data = await response.json().catch(() => null);
  if (!response.ok) {
    // No JSON body means the API itself didn't answer (e.g. the server isn't running).
    const message = data?.error || "Can't reach the SkillSwap server. Make sure it's running, then try again.";
    throw Object.assign(new Error(message), { status: data ? response.status : 0, code: data?.code });
  }
  return data;
}

// ---------- Accounts ----------
// The logged-in account, or null when nobody is logged in.
export async function getAccount() {
  try {
    return (await call("/auth/me")).user;
  } catch (error) {
    if (error.status === 401) return null;
    throw error;
  }
}
export const getAuthOptions = () => call("/auth/options");
export const logIn = (credentials) => call("/auth/login", "POST", credentials).then((data) => data.user);
export const signUp = (details) => call("/auth/signup", "POST", details).then((data) => data.user);
// as: "admin" for the demo admin, otherwise the demo user.
export const quickLogIn = (as) => call("/auth/quick", "POST", { as }).then((data) => data.user);
export const logOut = () => call("/auth/logout", "POST", {});

// ---------- Email links ----------
export const verifyEmail = (token) => call("/auth/verify", "POST", { token });
export const resendVerifyEmail = () => call("/auth/resend", "POST", {});
export const forgotPassword = (email) => call("/auth/forgot", "POST", { email });
export const resetPassword = (token, password) => call("/auth/reset", "POST", { token, password });

// ---------- Data ----------
// Everything the app needs once logged in, loaded in parallel.
export async function loadAll() {
  const [account, badges, categories, skills, skillOptions, reportReasons, blocks, plan, chats, notifications, users, matches, practicePartners, requests, sessions, reviews] = await Promise.all([
    call("/auth/me").then((data) => data.user),
    call("/users/badges"),
    call("/categories"),
    call("/skills"),
    call("/skill-options"),
    call("/report-reasons"),
    getBlocks(),
    getPlan(),
    getChats(),
    getNotifications(),
    call("/users"),
    getMatches({}),
    getPracticePartners(),
    call("/requests"),
    call("/sessions"),
    call("/reviews"),
  ]);
  return { account, badges, categories, skills, skillOptions, reportReasons, blocks, plan, chats, notifications, users, matches, practicePartners, requests, sessions, reviews };
}

// Practice is Premium: free users simply have no list.
export const getPracticePartners = () =>
  call("/practice").catch((error) => {
    if (error.code === "premium_required") return [];
    throw error;
  });
// filters: { language, level, location }, all optional and Premium
export const getMatches = (filters) => call(`/matches?${new URLSearchParams(filters)}`);
// { q, language, level, location }: people who teach a skill whose name contains q
export const searchPeople = (params) => call(`/search?${new URLSearchParams(params)}`);
export const updateUser = (user) => call(`/users/${user.id}`, "PUT", user);
export function uploadPhoto(userId, file) {
  const form = new FormData();
  form.append("photo", file);
  return call(`/users/${userId}/photo`, "POST", form);
}
export const createRequest = (draft) => call("/requests", "POST", draft);
export const respondToRequest = (requestId, status) => call(`/requests/${requestId}`, "PATCH", { status });
export const createSession = (draft) => call("/sessions", "POST", draft);
export const updateSession = (sessionId, draft) => call(`/sessions/${sessionId}`, "PUT", draft);
export const cancelSession = (sessionId, reason) => call(`/sessions/${sessionId}/cancel`, "POST", { reason });
export const completeSession = (sessionId) => call(`/sessions/${sessionId}`, "PATCH", { status: "completed" });
export const createReview = (draft) => call("/reviews", "POST", draft);
export const createReport = (draft) => call("/reports", "POST", draft);
export const getBlocks = () => call("/blocks");
export const blockUser = (userId) => call("/blocks", "POST", { userId });
export const unblockUser = (userId) => call(`/blocks/${userId}`, "DELETE", {});

// ---------- Swiping ----------
export const getSwipeDeck = () => call("/swipes/deck");
export const getMutualLikes = () => call("/swipes/matches");
export const sendSwipe = (userId, liked) => call("/swipes", "POST", { userId, liked });
export const undoSwipe = () => call("/swipes/undo", "POST", {});
export const getLikes = () => call("/swipes/likes");
export const getPassed = () => call("/swipes/passed");
export const likePassed = (userId) => call(`/swipes/passed/${encodeURIComponent(userId)}/like`, "POST", {});
export const returnPassed = (userId) => call(`/swipes/passed/${encodeURIComponent(userId)}/return`, "POST", {});

// ---------- Chat ----------
export const getChats = () => call("/chat");
export const getMessages = (userId, before) => call(`/chat/${userId}/messages${before ? `?before=${before}` : ""}`);
export const sendMessage = (userId, text) => call(`/chat/${userId}/messages`, "POST", { text });
export const markChatRead = (userId, seq) => call(`/chat/${userId}/read`, "POST", { seq });

// ---------- Notifications ----------
export const getNotifications = () => call("/notifications");
export const readNotification = (id) => call(`/notifications/${id}/read`, "POST", {});
export const readAllNotifications = () => call("/notifications/read-all", "POST", {});

// ---------- Plan ----------
export const getPlan = () => call("/plan");
export const startCheckout = () => call("/plan/checkout", "POST", {});
export const demoUpgrade = () => call("/plan/demo-upgrade", "POST", {});
export const cancelPlan = () => call("/plan/cancel", "POST", {});
export const resumePlan = () => call("/plan/resume", "POST", {});
export const startBoost = () => call("/plan/boost", "POST", {});

// ---------- Admin ----------
// Lists answer { items, total, page, pages }.
const query = (params) => new URLSearchParams(params).toString();
export const getAdminStats = () => call("/admin/stats");
export const getAdminUsers = (search, page) => call(`/admin/users?${query({ search, page })}`);
export const setUserBanned = (userId, banned, reason) => call(`/admin/users/${userId}`, "PATCH", { banned, reason });
export const setUserPremium = (userId, premium) => call(`/admin/users/${userId}/plan`, "PATCH", { premium });
export const removeUserPhoto = (userId) => call(`/admin/users/${userId}/photo`, "DELETE", {});
export const getAdminReports = (status, page) => call(`/admin/reports?${query({ status, page })}`);
export const closeReport = (reportId, status) => call(`/admin/reports/${reportId}`, "PATCH", { status });
export const getAdminReviews = (page) => call(`/admin/reviews?${query({ page })}`);
export const deleteReview = (reviewId) => call(`/admin/reviews/${reviewId}`, "DELETE", {});
export const getAdminLog = (page) => call(`/admin/log?${query({ page })}`);
