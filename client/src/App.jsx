import { useState, useEffect } from "react";
import { ArrowLeftRight, CalendarDays, History, Layers, MessageCircle, Shield, UserRound, Users } from "lucide-react";
import NavBar from "./components/NavBar.jsx";
import VerifyBanner from "./components/VerifyBanner.jsx";
import Toast from "./components/Toast.jsx";
import HomePage from "./pages/HomePage.jsx";
import ProfilePage from "./pages/ProfilePage.jsx";
import SwipePage from "./pages/SwipePage.jsx";
import PassedPage from "./pages/PassedPage.jsx";
import MatchesPage from "./pages/MatchesPage.jsx";
import RequestPage from "./pages/RequestPage.jsx";
import RequestsPage from "./pages/RequestsPage.jsx";
import SessionsPage from "./pages/SessionsPage.jsx";
import ChatPage from "./pages/ChatPage.jsx";
import ReportPage from "./pages/ReportPage.jsx";
import SettingsPage from "./pages/SettingsPage.jsx";
import PricingPage from "./pages/PricingPage.jsx";
import ResetPasswordPage from "./pages/ResetPasswordPage.jsx";
import AdminPage from "./pages/AdminPage.jsx";
import AuthPage from "./pages/AuthPage.jsx";
import * as api from "./api.js";
import { closeSocket, connectSocket, setOpenChat } from "./socket.js";
import { mergeMessages, getLastIncomingSeq } from "./utils/chatUtils.js";
import { getUserById, parseEmailLink } from "./utils/userUtils.js";
import { getRequestsForUser, getSessionsForUser, getReviewBy } from "./utils/exchangeUtils.js";

const PAGE_TITLES = {
  home: "Trade skills, not money",
  swipe: "Swipe",
  passed: "Passed",
  matches: "Matches",
  requests: "Requests",
  sessions: "Sessions",
  request: "Request a swap",
  chat: "Chat",
  report: "Report a user",
  settings: "Settings",
  pricing: "Free or Premium",
  admin: "Admin",
  auth: "Log in",
};

const EMPTY_SWIPES = { status: "loading", error: "", cards: [], hasMore: false, canUndo: false, mutualLikes: [], likes: [] };
const EMPTY_PASSED = { status: "idle", error: "", items: [] };

// Root component: checks who is logged in (or shows AuthPage), loads all data from the API into state,
// decides which page to show, and holds every action that changes data.
// Each handler calls the API, then updates state with the saved result.
function App() {
  // "checking" (is anyone logged in?) | "guest" (show AuthPage) | "loading" (fetching data) | "ready" | "error"
  const [phase, setPhase] = useState("checking");
  const [loadError, setLoadError] = useState("");
  const [authOptions, setAuthOptions] = useState({ quickLogin: null, quickAdmin: null });
  const [reloadKey, setReloadKey] = useState(0);
  const [currentUserId, setCurrentUserId] = useState(null);
  const [account, setAccount] = useState(null); // own account: email, emailVerified...
  const [badges, setBadges] = useState({}); // { userId: badge ids }
  const [resetToken, setResetToken] = useState(null); // from a reset link: shows ResetPasswordPage
  const [isAdmin, setIsAdmin] = useState(false); // only decides what is shown: the server checks every admin call
  const [skills, setSkills] = useState([]);
  const [skillCategories, setSkillCategories] = useState([]);
  const [skillOptions, setSkillOptions] = useState({ languages: [], levels: [] });
  const [reportReasons, setReportReasons] = useState([]);
  const [blocks, setBlocks] = useState([]); // people the user blocked
  const [users, setUsers] = useState([]);
  const [plan, setPlan] = useState(null); // from GET /api/plan; only decides what is shown, the server enforces it
  const [matches, setMatches] = useState([]); // swap match cards, best first
  const [practicePartners, setPracticePartners] = useState([]);
  const [requests, setRequests] = useState([]);
  const [sessions, setSessions] = useState([]);
  const [reviews, setReviews] = useState([]);

  const [activePage, setActivePage] = useState("home");
  const [viewedUserId, setViewedUserId] = useState(null);
  const [previousPage, setPreviousPage] = useState("home");
  const [requestTargetId, setRequestTargetId] = useState(null);
  const [requestType, setRequestType] = useState("swap"); // "swap" | "practice"
  const [requestSource, setRequestSource] = useState(undefined); // "swipe" when opened from the swipe page
  const [swipeState, setSwipeState] = useState(EMPTY_SWIPES);
  const [matchedCard, setMatchedCard] = useState(null); // the "It's a match!" screen
  const [passedState, setPassedState] = useState(EMPTY_PASSED); // Premium: people you swiped left on
  const [matchesTab, setMatchesTab] = useState("swap"); // "swap" | "practice"
  const [reportTarget, setReportTarget] = useState(null); // { id, name, photo }
  const [requestsTab, setRequestsTab] = useState("received");
  const [schedulingRequestId, setSchedulingRequestId] = useState(null);
  const [notice, setNotice] = useState(null);
  const [chats, setChats] = useState([]); // everyone you can chat with: [{ partner, lastMessage, lastMessageAt, unread }]
  // The open conversation: { partnerId, status, error, messages, hasMore, partnerReadSeq, myReadSeq } or null
  const [thread, setThread] = useState(null);
  const [notifications, setNotifications] = useState({ items: [], unread: 0 });
  const [pageVisible, setPageVisible] = useState(!document.hidden);

  const currentUser = getUserById(users, currentUserId);
  const viewedUser = getUserById(users, viewedUserId) || currentUser;
  const homePage = isAdmin ? "admin" : "home";

  // On start (and on "Try again"): find out who is logged in, then load their data.
  useEffect(() => {
    let cancelled = false;
    setPhase("checking");
    Promise.all([api.getAccount(), api.getAuthOptions()])
      .then(([account, options]) => {
        if (cancelled) return;
        setAuthOptions(options);
        if (account) enterApp(account);
        else setPhase("guest");
      })
      .catch((error) => {
        if (cancelled) return;
        setLoadError(error.message);
        setPhase("error");
      });
    return () => {
      cancelled = true;
    };
  }, [reloadKey]);

  // ---------- Email links ----------
  // Links in our emails end with #verify=... or #reset=... The secret is taken out of the address bar at once.
  useEffect(() => {
    function handleLink() {
      const link = parseEmailLink(window.location.hash);
      if (!link) return;
      window.history.replaceState(null, "", window.location.pathname + window.location.search);
      if (link.type === "reset") return setResetToken(link.token);
      api
        .verifyEmail(link.token)
        .then(() => {
          setAccount((current) => current && { ...current, emailVerified: true });
          showNotice("Your email is confirmed.");
        })
        .catch((error) => showNotice(error.message, "error"));
    }
    handleLink();
    window.addEventListener("hashchange", handleLink); // a link opened in a tab that's already here
    return () => window.removeEventListener("hashchange", handleLink);
  }, []);

  // ---------- Live updates ----------
  // Connected while logged in. Handlers only use state setters and API calls, so they never work with old state.
  useEffect(() => {
    if (phase !== "ready") return;
    let firstConnect = true;
    let reloadTimer;
    // Several changes in a row cause one reload.
    const reloadSoon = () => {
      clearTimeout(reloadTimer);
      reloadTimer = setTimeout(reloadQuietly, 300);
    };
    const close = connectSocket({
      connect: () => {
        // After a lost connection: catch up on what was missed.
        if (!firstConnect) {
          reloadSoon();
          setThread((current) => (current && current.status === "ready" ? { ...current, stale: true } : current));
        }
        firstConnect = false;
      },
      // The server ended the connection: logged out elsewhere, expired or banned. The next call says so (401).
      disconnect: (reason) => {
        if (reason === "io server disconnect") reloadQuietly();
      },
      "data:changed": reloadSoon,
      "notifications:changed": refreshNotifications,
      "chat:changed": refreshChats,
      "chat:message": ({ partnerId, message }) => {
        setThread((current) =>
          current && current.partnerId === partnerId && current.status === "ready"
            ? { ...current, messages: mergeMessages(current.messages, [message]) }
            : current
        );
        refreshChats();
      },
      "chat:read": ({ partnerId, seq }) => {
        setThread((current) =>
          current && current.partnerId === partnerId
            ? { ...current, partnerReadSeq: Math.max(current.partnerReadSeq, seq) }
            : current
        );
      },
    });
    return () => {
      clearTimeout(reloadTimer);
      close();
    };
  }, [phase, currentUserId]);

  useEffect(() => {
    const update = () => setPageVisible(!document.hidden);
    document.addEventListener("visibilitychange", update);
    return () => document.removeEventListener("visibilitychange", update);
  }, []);

  // The chat really on screen: its messages count as read and need no notification.
  const viewedChatId = activePage === "chat" && pageVisible && thread && thread.status === "ready" ? thread.partnerId : null;
  const lastIncomingSeq = viewedChatId ? getLastIncomingSeq(thread.messages, viewedChatId) : 0;

  useEffect(() => {
    setOpenChat(viewedChatId);
  }, [viewedChatId]);

  useEffect(() => {
    if (!viewedChatId || lastIncomingSeq <= thread.myReadSeq) return;
    api
      .markChatRead(viewedChatId, lastIncomingSeq)
      .then(() => {
        setThread((current) =>
          current && current.partnerId === viewedChatId
            ? { ...current, myReadSeq: Math.max(current.myReadSeq, lastIncomingSeq) }
            : current
        );
        refreshChats();
      })
      .catch(() => {}); // the next message tries again
  }, [viewedChatId, lastIncomingSeq]);

  // After a lost connection: load the newest messages of the open chat again.
  useEffect(() => {
    if (thread && thread.stale) loadThread(thread.partnerId);
  }, [thread?.stale]);

  // Start each new screen at the top and keep the tab title in sync.
  useEffect(() => {
    window.scrollTo(0, 0);
    let title = phase === "guest" ? PAGE_TITLES.auth : PAGE_TITLES[activePage];
    if (activePage === "profile" && viewedUser) title = viewedUser.id === currentUserId ? "My profile" : viewedUser.name;
    document.title = `${title} · SkillSwap`;
  }, [phase, activePage, viewedUserId, viewedUser?.id, viewedUser?.name, currentUserId]);

  // Back from Stripe: the webhook can take a few seconds, so check the plan a few times.
  useEffect(() => {
    if (phase !== "ready") return;
    const result = new URLSearchParams(window.location.search).get("checkout");
    if (!result) return;
    window.history.replaceState(null, "", window.location.pathname);
    if (result !== "success") return showNotice("Payment cancelled. Nothing was charged.");
    showNotice("Thank you! Premium starts as soon as Stripe confirms the payment.");
    setActivePage("settings");
    [1500, 4000, 9000].forEach((delay) => setTimeout(refreshPlan, delay));
  }, [phase]);

  // ---------- Accounts ----------
  // After login / sign-up / on start with a valid cookie: load everything for this account.
  // A new account without skills lands on its profile (in edit mode) instead of the home page.
  function enterApp(account) {
    const admin = account.role === "admin";
    const isNew = account.skillsToTeach.length === 0 || account.skillsToLearn.length === 0;
    setCurrentUserId(account.id);
    setViewedUserId(account.id);
    setIsAdmin(admin);
    setActivePage(admin ? "admin" : isNew ? "profile" : "home");
    setPreviousPage(admin ? "admin" : "home");
    setPhase("loading");
    api
      .loadAll()
      .then((data) => {
        applyData(data);
        setPhase("ready");
      })
      .catch((error) => {
        if (error.status === 401) return leaveApp("Your session ended. Please log in again.");
        setLoadError(error.message);
        setPhase("error");
      });
  }

  function applyData(data) {
    setAccount(data.account);
    setBadges(data.badges);
    setSkills(data.skills);
    setSkillCategories(data.categories);
    setSkillOptions(data.skillOptions);
    setReportReasons(data.reportReasons);
    setBlocks(data.blocks);
    setUsers(data.users);
    setPlan(data.plan);
    setChats(data.chats);
    setNotifications(data.notifications);
    setMatches(data.matches);
    setPracticePartners(data.practicePartners);
    setRequests(data.requests);
    setSessions(data.sessions);
    setReviews(data.reviews);
  }

  // Clears everything that belonged to the logged-in user and shows the login screen.
  function leaveApp(message) {
    setCurrentUserId(null);
    setViewedUserId(null);
    setIsAdmin(false);
    setAccount(null);
    setBadges({});
    setBlocks([]);
    setSwipeState(EMPTY_SWIPES);
    setPassedState(EMPTY_PASSED);
    setMatchedCard(null);
    setReportTarget(null);
    setUsers([]);
    setPlan(null);
    setChats([]);
    setThread(null);
    setNotifications({ items: [], unread: 0 });
    setMatches([]);
    setPracticePartners([]);
    setRequests([]);
    setSessions([]);
    setReviews([]);
    setRequestTargetId(null);
    setSchedulingRequestId(null);
    setRequestsTab("received");
    setMatchesTab("swap");
    setActivePage("home");
    setPhase("guest");
    if (message) showNotice(message);
  }

  // These return promises so AuthPage can show errors on the form.
  async function handleLogIn(credentials) {
    const account = await api.logIn(credentials);
    enterApp(account);
    showNotice(`Welcome back, ${account.name.split(" ")[0]}`);
  }

  // The account comes first (uploads need a login). A failed photo never blocks a new account.
  async function handleSignUp({ photoFile, ...details }) {
    const account = await api.signUp(details);
    let photoProblem = "";
    if (photoFile) {
      try {
        await api.uploadPhoto(account.id, photoFile);
      } catch (error) {
        photoProblem = error.message;
      }
    }
    enterApp(account);
    if (photoProblem) showNotice(`Account created, but your photo wasn't added: ${photoProblem}`, "error");
    else showNotice(account.emailVerified ? "Account created. Add your skills to start matching." : "Account created. We sent you an email to confirm your address.");
  }

  async function handleQuickLogIn(as) {
    const account = await api.quickLogIn(as);
    enterApp(account);
    showNotice(`Logged in as ${account.name}`);
  }

  async function handleLogOut() {
    closeSocket();
    try {
      await api.logOut();
    } catch {
      // Even if the server can't be reached, forget the user locally.
    }
    leaveApp("You've logged out.");
  }

  // POST /api/auth/reset. Every login of the account ends, this one included.
  async function handleResetPassword(password) {
    await api.resetPassword(resetToken, password);
    closeSocket();
    setResetToken(null);
    leaveApp("Password saved. Log in with the new one.");
  }

  // POST /api/auth/resend
  async function handleResendEmail() {
    try {
      await api.resendVerifyEmail();
      showNotice("Email sent. Check your inbox and spam folder.");
    } catch (error) {
      showError(error);
    }
  }

  // ---------- Navigation ----------
  function goTo(pageId) {
    if (pageId !== activePage) setPreviousPage(activePage);
    setActivePage(pageId);
    if (pageId === "profile") setViewedUserId(currentUserId);
    if (pageId !== "sessions") setSchedulingRequestId(null);
    if (pageId === "chat") setThread(null);
    // The match screen belongs to the page it opened on (Swipe or Passed).
    if (pageId !== activePage) setMatchedCard(null);
  }

  function openProfile(userId) {
    setPreviousPage(activePage === "profile" ? previousPage : activePage);
    setViewedUserId(userId);
    setActivePage("profile");
  }

  function startRequest(userId, type = "swap", source) {
    setRequestType(type);
    setRequestSource(source);
    setPreviousPage(activePage);
    setRequestTargetId(userId);
    setActivePage("request");
  }

  function startReport(user) {
    setPreviousPage(activePage === "report" ? previousPage : activePage);
    setReportTarget({ id: user.id, name: user.name, photo: user.photo });
    setActivePage("report");
  }

  function startScheduling(requestId) {
    setSchedulingRequestId(requestId);
    setActivePage("sessions");
    window.scrollTo(0, 0);
  }

  function showNotice(text, tone = "success") {
    setNotice({ id: Date.now(), text, tone });
  }

  // A 401 means the login expired (or was ended elsewhere): back to the login screen.
  // Plan errors mean the plan on screen is out of date (e.g. Premium just ended), so it's loaded again.
  function showError(error) {
    if (error.status === 401) return leaveApp("Your session ended. Please log in again.");
    if (error.code === "premium_required" || error.code === "limit_reached") refreshPlan();
    showNotice(error.message, "error");
  }

  async function refreshPlan() {
    try {
      setPlan(await api.getPlan());
    } catch {
      // Keep the old numbers; the next action reports any real problem.
    }
  }

  // ---------- Data actions ----------
  // handleSaveProfile and handleSubmitReview resolve to true when saved, false on failure,
  // so their forms stay open (and keep what was typed) if saving fails.
  // PUT /api/users/:id, then POST /api/users/:id/photo when a new photo was chosen
  async function handleSaveProfile(updatedUser, photoFile) {
    try {
      let saved = await api.updateUser(updatedUser);
      if (photoFile) {
        // Keep the text changes on screen even if the photo fails.
        const textSaved = saved;
        setUsers((all) => all.map((user) => (user.id === textSaved.id ? textSaved : user)));
        saved = await api.uploadPhoto(textSaved.id, photoFile);
      }
      setUsers((all) => all.map((user) => (user.id === saved.id ? saved : user)));
      // The skills decide who matches and who can practise together, so ask the server again.
      // The profile is saved either way, so a failure here only leaves the old lists on screen.
      try {
        const [newMatches, newPartners] = await Promise.all([api.getMatches({}), api.getPracticePartners()]);
        setMatches(newMatches);
        setPracticePartners(newPartners);
      } catch {
        showNotice("Profile saved, but your matches couldn't be refreshed.", "error");
        return true;
      }
      showNotice("Profile saved");
      return true;
    } catch (error) {
      showError(error);
      return false;
    }
  }

  // POST /api/requests
  async function handleSendRequest(draft) {
    try {
      const request = await api.createRequest({ ...draft, source: requestSource });
      setRequests((all) => [request, ...all]);
      refreshPlan(); // requests left today
      // Close the request page and go back to where the user started (match card / profile now show "Pending").
      setRequestTargetId(null);
      setRequestsTab("sent");
      setActivePage(previousPage === "request" ? "matches" : previousPage);
      showNotice(`Request sent to ${(getUserById(users, draft.toUserId) || { name: "your partner" }).name}. Track it under Requests → Sent.`);
    } catch (error) {
      showError(error);
    }
  }

  // PATCH /api/requests/:id { status }
  async function handleRespondToRequest(requestId, status) {
    try {
      const updated = await api.respondToRequest(requestId, status);
      setRequests((all) => all.map((r) => (r.id === updated.id ? updated : r)));
      if (status === "accepted") refreshChats(); // you can chat now
      const name = (getUserById(users, updated.fromUserId) || { name: "them" }).name;
      showNotice(status === "accepted" ? `You accepted ${name}'s request. Schedule a session next.` : `Request from ${name} declined`);
    } catch (error) {
      showError(error);
    }
  }

  // POST /api/sessions
  async function handleScheduleSession(draft) {
    try {
      const session = await api.createSession(draft);
      setSessions((all) => [...all, session]);
      setSchedulingRequestId(null);
      showNotice("Session scheduled");
    } catch (error) {
      showError(error);
    }
  }

  // PUT /api/sessions/:id. Resolves to true when saved.
  async function handleEditSession(sessionId, draft) {
    try {
      const updated = await api.updateSession(sessionId, draft);
      setSessions((all) => all.map((s) => (s.id === updated.id ? updated : s)));
      showNotice("Session changed");
      return true;
    } catch (error) {
      showError(error);
      return false;
    }
  }

  // POST /api/sessions/:id/cancel
  async function handleCancelSession(sessionId, reason) {
    try {
      const updated = await api.cancelSession(sessionId, reason);
      setSessions((all) => all.map((s) => (s.id === updated.id ? updated : s)));
      showNotice("Session cancelled");
    } catch (error) {
      showError(error);
    }
  }

  // PATCH /api/sessions/:id { status: "completed" }
  async function handleCompleteSession(sessionId) {
    try {
      const updated = await api.completeSession(sessionId);
      setSessions((all) => all.map((s) => (s.id === updated.id ? updated : s)));
      showNotice("Marked as done. You can leave a review now.");
    } catch (error) {
      showError(error);
    }
  }

  // POST /api/reviews (the server works out who is being reviewed)
  async function handleSubmitReview(draft) {
    if (getReviewBy(reviews, draft.sessionId, currentUserId)) return true;
    try {
      const review = await api.createReview({ sessionId: draft.sessionId, rating: draft.rating, comment: draft.comment });
      setReviews((all) => [...all, review]);
      showNotice(`Review posted to ${(getUserById(users, review.revieweeId) || { name: "your partner" }).name}'s profile`);
      return true;
    } catch (error) {
      showError(error);
      return false;
    }
  }

  // ---------- Chat and notifications ----------
  // Background refreshes: a failure keeps what's on screen. Only an ended login is acted on.
  function handleQuietError(error) {
    if (error.status === 401) leaveApp("Your session ended. Please log in again.");
  }
  async function reloadQuietly() {
    try {
      applyData(await api.loadAll());
    } catch (error) {
      handleQuietError(error);
    }
  }
  function refreshChats() {
    api.getChats().then(setChats).catch(handleQuietError);
  }
  function refreshNotifications() {
    api.getNotifications().then(setNotifications).catch(handleQuietError);
  }

  function openChat(partnerId) {
    if (activePage !== "chat") setPreviousPage(activePage);
    setActivePage("chat");
    setMatchedCard(null);
    loadThread(partnerId);
  }

  // GET /api/chat/:userId/messages (the newest page)
  async function loadThread(partnerId) {
    const empty = { partnerId, error: "", messages: [], hasMore: false, partnerReadSeq: 0, myReadSeq: 0 };
    // Opening the same chat again (after a lost connection) keeps its messages on screen meanwhile.
    setThread((current) =>
      current && current.partnerId === partnerId && current.status === "ready"
        ? { ...current, stale: false }
        : { ...empty, status: "loading" }
    );
    try {
      const data = await api.getMessages(partnerId);
      setThread((current) => {
        if (!current || current.partnerId !== partnerId) return current; // another chat was opened meanwhile
        if (current.status !== "ready") return { ...empty, status: "ready", ...data };
        // Older pages already loaded stay, unless so much was missed that there would be a gap.
        const newest = current.messages.length ? current.messages[current.messages.length - 1].seq : 0;
        const connects = data.messages.length === 0 || data.messages[0].seq <= newest + 1;
        return connects
          ? { ...current, ...data, messages: mergeMessages(current.messages, data.messages), hasMore: current.hasMore }
          : { ...current, ...data };
      });
    } catch (error) {
      if (error.status === 401) return showError(error);
      setThread((current) =>
        current && current.partnerId === partnerId && current.status === "loading"
          ? { ...current, status: "error", error: error.message }
          : current
      );
    }
  }

  async function handleLoadOlder() {
    const { partnerId, messages } = thread;
    try {
      const data = await api.getMessages(partnerId, messages[0].seq);
      setThread((current) =>
        current && current.partnerId === partnerId
          ? { ...current, messages: mergeMessages(current.messages, data.messages), hasMore: data.hasMore }
          : current
      );
    } catch (error) {
      showError(error);
    }
  }

  // POST /api/chat/:userId/messages. Resolves to true when sent.
  async function handleSendMessage(text) {
    const { partnerId } = thread;
    try {
      const message = await api.sendMessage(partnerId, text);
      setThread((current) =>
        current && current.partnerId === partnerId
          ? { ...current, messages: mergeMessages(current.messages, [message]) }
          : current
      );
      refreshChats();
      return true;
    } catch (error) {
      showError(error);
      return false;
    }
  }

  // A click on a notification: mark it as read and go where it happened.
  function handleOpenNotification(item) {
    handleReadNotification(item);
    if (item.page === "chat" && item.actor) openChat(item.actor.id);
    else goTo(item.page === "home" ? homePage : item.page);
  }
  async function handleReadNotification(item) {
    if (item.read) return;
    try {
      await api.readNotification(item.id);
      refreshNotifications();
    } catch (error) {
      showError(error);
    }
  }
  async function handleReadAllNotifications() {
    try {
      await api.readAllNotifications();
      refreshNotifications();
    } catch (error) {
      showError(error);
    }
  }

  // ---------- Swiping ----------
  // People in the deck may have joined after `users` was loaded: add them, so their profile can open.
  function rememberUsers(people) {
    setUsers((all) => [...all, ...people.filter((person) => !all.some((user) => user.id === person.id))]);
  }

  // GET /api/swipes/deck and /matches
  async function handleLoadSwipes() {
    setSwipeState((state) => ({ ...state, status: "loading" }));
    try {
      const [deck, mutualLikes, likes] = await Promise.all([
        api.getSwipeDeck(),
        api.getMutualLikes(),
        plan.premium ? api.getLikes() : [],
      ]);
      rememberUsers([...deck.cards, ...mutualLikes, ...likes].map((item) => item.user));
      setSwipeState({ status: "ready", error: "", ...deck, mutualLikes, likes });
    } catch (error) {
      if (error.status === 401) return showError(error);
      if (error.code === "premium_required") refreshPlan();
      setSwipeState((state) => ({ ...state, status: "error", error: error.message }));
    }
  }

  // POST /api/swipes. The card leaves at once and comes back if saving fails.
  async function handleSwipe(card, liked) {
    const withoutCard = (cards) => cards.filter((c) => c.user.id !== card.user.id);
    setSwipeState((state) => ({ ...state, cards: withoutCard(state.cards) }));
    try {
      const { matched, canUndo, swipesLeft } = await api.sendSwipe(card.user.id, liked);
      setPlan((current) => ({ ...current, swipesLeft }));
      setSwipeState((state) => ({ ...state, likes: withoutCard(state.likes) }));
      setSwipeState((state) => ({ ...state, canUndo }));
      if (matched) {
        setMatchedCard(card);
        refreshChats(); // you can chat now
        setSwipeState((state) => ({
          ...state,
          mutualLikes: [{ ...card, matchedAt: new Date().toISOString() }, ...state.mutualLikes],
        }));
      }
    } catch (error) {
      showError(error);
      // 404 / 409: they left the deck (or were already swiped), so don't bring the card back.
      if (error.status !== 404 && error.status !== 409 && error.status !== 401) {
        setSwipeState((state) => ({ ...state, cards: [card, ...withoutCard(state.cards)] }));
      }
    }
  }

  // POST /api/swipes/undo (free users: plan.undosLeft a day)
  async function handleUndoSwipe() {
    try {
      const { card, undosLeft } = await api.undoSwipe();
      setPlan((current) => ({ ...current, undosLeft }));
      if (card && plan.premium) {
        // They may be someone who likes you.
        api.getLikes().then((likes) => setSwipeState((state) => ({ ...state, likes }))).catch(() => {});
      }
      setSwipeState((state) => ({
        ...state,
        canUndo: false,
        cards: card ? [card, ...state.cards.filter((c) => c.user.id !== card.user.id)] : state.cards,
      }));
      if (!card) showNotice("Swipe undone. This person isn't available any more.");
    } catch (error) {
      setSwipeState((state) => ({ ...state, canUndo: false }));
      showError(error);
    }
  }

  // ---------- Passed list (Premium) ----------
  // GET /api/swipes/passed
  async function handleLoadPassed() {
    setPassedState((state) => ({ ...state, status: "loading" }));
    try {
      const items = await api.getPassed();
      rememberUsers(items.map((item) => item.user));
      setPassedState({ status: "ready", error: "", items });
    } catch (error) {
      if (error.status === 401) return showError(error);
      if (error.code === "premium_required") refreshPlan();
      setPassedState((state) => ({ ...state, status: "error", error: error.message }));
    }
  }

  const withoutPassed = (userId) =>
    setPassedState((state) => ({ ...state, items: state.items.filter((item) => item.user.id !== userId) }));

  // POST /api/swipes/passed/:userId/like: a right swipe after all. If they liked you too, the match screen opens.
  async function handleLikePassed(userId) {
    try {
      const { matched, card } = await api.likePassed(userId);
      withoutPassed(userId);
      if (matched) {
        setMatchedCard(card);
        refreshChats(); // you can chat now
      } else {
        showNotice(`You liked ${card.user.name}. If they like you back, it's a match.`);
      }
    } catch (error) {
      showError(error);
      if (error.status === 404 || error.status === 409) withoutPassed(userId); // no longer in the list
    }
  }

  // POST /api/swipes/passed/:userId/return: back in the deck (which reloads when the Swipe page opens).
  async function handleReturnPassed(userId) {
    const name = getUserById(users, userId)?.name || "They";
    try {
      await api.returnPassed(userId);
      withoutPassed(userId);
      showNotice(`${name} is back in your deck.`);
    } catch (error) {
      showError(error);
      if (error.status === 404 || error.status === 409) withoutPassed(userId);
    }
  }

  // ---------- Plan ----------
  // Runs a plan action that answers with the new plan, then reloads what depends on it (practice partners, badge).
  async function changePlan(action, doneText) {
    try {
      setPlan(await action());
      showNotice(doneText);
      applyData(await api.loadAll());
    } catch (error) {
      showError(error);
    }
  }
  const handleDemoUpgrade = () => changePlan(api.demoUpgrade, "Welcome to Premium. Nothing was charged.");
  const handleCancelPlan = () => changePlan(api.cancelPlan, "Premium cancelled. You keep it until the end date.");
  const handleResumePlan = () => changePlan(api.resumePlan, "Premium stays on.");
  const handleBoost = () => changePlan(api.startBoost, "You're boosted for the next 24 hours.");

  // Leaves the site for Stripe's payment page.
  async function handleCheckout() {
    try {
      const { url } = await api.startCheckout();
      window.location.assign(url);
    } catch (error) {
      showError(error);
    }
  }

  // GET /api/search
  async function handleSearch(params) {
    try {
      const data = await api.searchPeople(params);
      rememberUsers(data.items.map((item) => item.user));
      return data;
    } catch (error) {
      if (error.status === 401) leaveApp("Your session ended. Please log in again.");
      if (error.code === "premium_required") refreshPlan();
      throw error;
    }
  }

  // GET /api/matches with Premium filters
  async function handleFilterMatches(filters) {
    try {
      const cards = await api.getMatches({ ...filters, location: filters.location.trim() });
      rememberUsers(cards.map((card) => card.user));
      return cards;
    } catch (error) {
      if (error.status === 401) leaveApp("Your session ended. Please log in again.");
      if (error.code === "premium_required") refreshPlan();
      throw error;
    }
  }

  // ---------- Safety ----------
  // POST /api/reports. Resolves to true when sent.
  async function handleSendReport(draft) {
    try {
      await api.createReport(draft);
      setActivePage(previousPage);
      setReportTarget(null);
      showNotice("Report sent. An admin will look at it.");
      return true;
    } catch (error) {
      showError(error);
      return false;
    }
  }

  // POST /api/blocks, then reload: the person disappears from every list.
  async function handleBlock(user) {
    try {
      await api.blockUser(user.id);
      // Leave anything about them before their data goes.
      setActivePage("matches");
      setViewedUserId(currentUserId);
      setRequestTargetId(null);
      setSchedulingRequestId(null);
      setMatchedCard(null);
      setThread(null);
      setPassedState((state) => ({ ...state, items: state.items.filter((item) => item.user.id !== user.id) }));
      applyData(await api.loadAll());
      showNotice(`You blocked ${user.name}. You can undo this in Settings.`);
    } catch (error) {
      showError(error);
    }
  }

  // DELETE /api/blocks/:userId, then reload.
  async function handleUnblock(user) {
    try {
      await api.unblockUser(user.id);
      applyData(await api.loadAll());
      showNotice(`You unblocked ${user.name}.`);
    } catch (error) {
      showError(error);
    }
  }

  // ---------- Admin ----------
  // The admin page keeps its own lists (they're paged), so it gets the calls themselves.
  // An expired login still returns to the login screen; other errors are shown by the page.
  function adminCall(apiFunction) {
    return async (...args) => {
      try {
        return await apiFunction(...args);
      } catch (error) {
        if (error.status === 401) leaveApp("Your session ended. Please log in again.");
        throw error;
      }
    };
  }
  const adminApi = {
    getStats: adminCall(api.getAdminStats),
    getUsers: adminCall(api.getAdminUsers),
    setBanned: adminCall(api.setUserBanned),
    setPremium: adminCall(api.setUserPremium),
    removePhoto: adminCall(api.removeUserPhoto),
    getReports: adminCall(api.getAdminReports),
    closeReport: adminCall(api.closeReport),
    getReviews: adminCall(api.getAdminReviews),
    deleteReview: adminCall(api.deleteReview),
    getLog: adminCall(api.getAdminLog),
  };

  const toast = <Toast notice={notice} onDismiss={() => setNotice(null)} />;

  if (resetToken) {
    return (
      <>
        <ResetPasswordPage onReset={handleResetPassword} onCancel={() => setResetToken(null)} />
        {toast}
      </>
    );
  }

  if (phase === "guest") {
    return (
      <>
        <AuthPage
          quickLogin={authOptions.quickLogin}
          quickAdmin={authOptions.quickAdmin}
          onLogIn={handleLogIn}
          onSignUp={handleSignUp}
          onQuickLogIn={handleQuickLogIn}
          onForgot={api.forgotPassword}
        />
        {toast}
      </>
    );
  }

  if (phase !== "ready" || !currentUser || !plan) {
    return (
      <main className="page">
        <div className="wrap narrow">
          {phase === "error" ? (
            <div className="empty-state" role="alert">
              <h1 className="form__title">Couldn't load SkillSwap</h1>
              <p className="empty">{loadError}</p>
              <button type="button" className="btn btn--primary" onClick={() => setReloadKey(reloadKey + 1)}>
                Try again
              </button>
            </div>
          ) : (
            <p className="empty" role="status">Loading…</p>
          )}
        </div>
      </main>
    );
  }

  // Nav counts: requests waiting for an answer, past sessions waiting for a review.
  const pendingReceived = getRequestsForUser(requests, currentUserId).received.filter((r) => r.status === "pending").length;
  const reviewsDue = getSessionsForUser(sessions, currentUserId).past.filter((s) => !getReviewBy(reviews, s.id, currentUserId)).length;
  // Admins don't swap skills: they get the dashboard and their own profile.
  const navLinks = isAdmin
    ? [
        { id: "admin", label: "Admin", Icon: Shield },
        { id: "profile", label: "Profile", Icon: UserRound, desktopOnly: true },
      ]
    : [
        { id: "swipe", label: "Swipe", Icon: Layers },
        { id: "matches", label: "Matches", Icon: Users },
        { id: "chat", label: "Chat", Icon: MessageCircle, count: chats.reduce((sum, chat) => sum + chat.unread, 0) },
        { id: "requests", label: "Requests", Icon: ArrowLeftRight, count: pendingReceived },
        { id: "sessions", label: "Sessions", Icon: CalendarDays, count: reviewsDue },
        // On phones, Passed is reached from the Swipe page.
        { id: "passed", label: "Passed", Icon: History, desktopOnly: true },
        { id: "profile", label: "Profile", Icon: UserRound, desktopOnly: true },
      ];
  const requestTarget = requestTargetId ? getUserById(users, requestTargetId) : null;
  const navActive = activePage === "profile" && viewedUserId !== currentUserId ? null : activePage;

  return (
    <>
      <NavBar
        currentUser={currentUser}
        links={navLinks}
        activePage={navActive}
        homePage={homePage}
        notifications={notifications}
        onOpenNotification={handleOpenNotification}
        onReadNotification={handleReadNotification}
        onReadAllNotifications={handleReadAllNotifications}
        onNavigate={goTo}
        onLogOut={handleLogOut}
      />
      {account && !account.emailVerified && <VerifyBanner email={account.email} onResend={handleResendEmail} />}

      {activePage === "home" && (
        <HomePage
          users={users}
          skills={skills}
          badges={badges}
          matches={matches}
          reviews={reviews}
          requests={requests}
          currentUserId={currentUserId}
          onNavigate={goTo}
          onOpenProfile={openProfile}
          onRequest={startRequest}
          onReport={startReport}
        />
      )}

      {activePage === "profile" && (
        <ProfilePage
          user={viewedUser}
          currentUser={currentUser}
          users={users}
          skills={skills}
          badges={badges}
          categories={skillCategories}
          skillOptions={skillOptions}
          practicePartners={practicePartners}
          reviews={reviews}
          requests={requests}
          onSaveProfile={handleSaveProfile}
          onOpenProfile={openProfile}
          onRequest={startRequest}
          onReport={startReport}
          onBlock={handleBlock}
          onOpenSettings={() => goTo("settings")}
          onOpenChat={chats.some((chat) => chat.partner.id === viewedUser.id) ? openChat : null}
          onUpgrade={plan.premium || isAdmin ? null : () => goTo("pricing")}
          isAdmin={isAdmin}
          hasUpcomingSession={sessions.some((s) => s.status === "upcoming" && s.participants.includes(viewedUser.id))}
          onBack={() => goTo(previousPage === "profile" ? "matches" : previousPage)}
        />
      )}

      {activePage === "swipe" && !isAdmin && (
        <SwipePage
          swipeState={swipeState}
          matchedCard={matchedCard}
          plan={plan}
          onUpgrade={() => goTo("pricing")}
          currentUser={currentUser}
          skills={skills}
          badges={badges}
          requests={requests}
          onLoad={handleLoadSwipes}
          onSwipe={handleSwipe}
          onUndo={handleUndoSwipe}
          onCloseMatch={() => setMatchedCard(null)}
          onRequest={(userId) => {
            setMatchedCard(null);
            startRequest(userId, "swap", "swipe");
          }}
          onOpenChat={openChat}
          onOpenPassed={() => goTo("passed")}
          onOpenProfile={openProfile}
          onReport={startReport}
        />
      )}

      {activePage === "passed" && !isAdmin && (
        <PassedPage
          passedState={passedState}
          plan={plan}
          matchedCard={matchedCard}
          currentUser={currentUser}
          skills={skills}
          onLoad={handleLoadPassed}
          onLike={handleLikePassed}
          onReturn={handleReturnPassed}
          onCloseMatch={() => setMatchedCard(null)}
          onRequest={(userId) => {
            setMatchedCard(null);
            startRequest(userId, "swap", "swipe");
          }}
          onOpenChat={openChat}
          onUpgrade={() => goTo("pricing")}
          onOpenProfile={openProfile}
          onBack={() => goTo(previousPage === "passed" ? "swipe" : previousPage)}
        />
      )}

      {activePage === "matches" && (
        <MatchesPage
          users={users}
          currentUserId={currentUserId}
          skills={skills}
          badges={badges}
          onSearch={handleSearch}
          categories={skillCategories}
          skillOptions={skillOptions}
          matches={matches}
          premium={plan.premium}
          onFilter={handleFilterMatches}
          onUpgrade={() => goTo("pricing")}
          practicePartners={practicePartners}
          reviews={reviews}
          requests={requests}
          tab={matchesTab}
          onTabChange={setMatchesTab}
          onOpenProfile={openProfile}
          onRequest={startRequest}
          onReport={startReport}
        />
      )}

      {activePage === "request" && requestTarget && (
        <RequestPage
          currentUser={currentUser}
          partner={requestTarget}
          type={requestType}
          plan={plan}
          onUpgrade={() => goTo("pricing")}
          practiceSkills={(practicePartners.find((p) => p.userId === requestTargetId) || { skills: [] }).skills}
          skills={skills}
          reviews={reviews}
          onSend={handleSendRequest}
          onCancel={() => setActivePage(previousPage)}
        />
      )}

      {activePage === "chat" && !isAdmin && (
        <ChatPage
          chats={chats}
          thread={thread}
          currentUserId={currentUserId}
          onOpenChat={openChat}
          onCloseChat={() => setThread(null)}
          onSend={handleSendMessage}
          onLoadOlder={handleLoadOlder}
          onOpenProfile={openProfile}
          onReport={startReport}
          onFindMatches={() => goTo("matches")}
        />
      )}

      {activePage === "report" && reportTarget && (
        <ReportPage
          user={reportTarget}
          reasons={reportReasons}
          onSend={handleSendReport}
          onCancel={() => setActivePage(previousPage)}
        />
      )}

      {activePage === "settings" && (
        <SettingsPage
          plan={plan}
          isAdmin={isAdmin}
          blocks={blocks}
          onUpgrade={() => goTo("pricing")}
          onCancelPlan={handleCancelPlan}
          onResumePlan={handleResumePlan}
          onBoost={handleBoost}
          onUnblock={handleUnblock}
          onBack={() => goTo("profile")}
        />
      )}

      {activePage === "pricing" && !isAdmin && (
        <PricingPage
          plan={plan}
          onCheckout={handleCheckout}
          onDemoUpgrade={handleDemoUpgrade}
          onOpenSettings={() => goTo("settings")}
          onBack={() => setActivePage(previousPage === "pricing" ? "matches" : previousPage)}
        />
      )}

      {activePage === "admin" && isAdmin && (
        <AdminPage adminApi={adminApi} reasons={reportReasons} onNotice={showNotice} />
      )}

      {activePage === "requests" && (
        <RequestsPage
          requests={requests}
          sessions={sessions}
          users={users}
          skills={skills}
          currentUserId={currentUserId}
          tab={requestsTab}
          onTabChange={setRequestsTab}
          onRespond={handleRespondToRequest}
          onSchedule={startScheduling}
          onOpenProfile={openProfile}
          onFindMatches={() => goTo("matches")}
        />
      )}

      {activePage === "sessions" && (
        <SessionsPage
          sessions={sessions}
          requests={requests}
          reviews={reviews}
          users={users}
          skills={skills}
          currentUserId={currentUserId}
          schedulingRequestId={schedulingRequestId}
          onStartScheduling={startScheduling}
          onCancelScheduling={() => setSchedulingRequestId(null)}
          onSchedule={handleScheduleSession}
          onEditSession={handleEditSession}
          onCancelSession={handleCancelSession}
          onComplete={handleCompleteSession}
          onSubmitReview={handleSubmitReview}
          onOpenProfile={openProfile}
        />
      )}

      {toast}
    </>
  );
}

export default App;
