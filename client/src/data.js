// SkillSwap starter data. The live data is in MongoDB; this file is what `npm run seed` (server/src/seed.js)
// loads into the database. The React app no longer imports it.
// Every entity uses string ids and ISO dates, the same shape the API returns.

// The demo account used by "Quick access" on the login screen (QUICK_LOGIN_USER_ID in server/.env).
export const currentUserId = "u1";

// ---------------------------------------------------------------------------
// Skills — { id, name, category }
// ---------------------------------------------------------------------------
export const skillCategories = [
  "Languages",
  "Music",
  "Tech",
  "Creative",
  "Cooking",
  "Fitness",
  "Business",
];

export const skills = [
  { id: "s1", name: "Spanish", category: "Languages" },
  { id: "s2", name: "French", category: "Languages" },
  { id: "s3", name: "Japanese", category: "Languages" },
  { id: "s4", name: "Arabic", category: "Languages" },
  { id: "s5", name: "Guitar", category: "Music" },
  { id: "s6", name: "Piano", category: "Music" },
  { id: "s7", name: "Music production", category: "Music" },
  { id: "s8", name: "JavaScript", category: "Tech" },
  { id: "s9", name: "Python", category: "Tech" },
  { id: "s10", name: "UI design", category: "Tech" },
  { id: "s11", name: "Data analysis", category: "Tech" },
  { id: "s12", name: "Photography", category: "Creative" },
  { id: "s13", name: "Drawing", category: "Creative" },
  { id: "s14", name: "Video editing", category: "Creative" },
  { id: "s15", name: "Baking", category: "Cooking" },
  { id: "s16", name: "Vegetarian cooking", category: "Cooking" },
  { id: "s17", name: "Yoga", category: "Fitness" },
  { id: "s18", name: "Running coaching", category: "Fitness" },
  { id: "s19", name: "Public speaking", category: "Business" },
  { id: "s20", name: "Personal finance", category: "Business" },
];

// ---------------------------------------------------------------------------
// Users — { id, name, email, bio, photo, skillsToTeach[], skillsToLearn[], location, joinedAt }
// Each skill is { skillId, language (the session is held in), level }.
// plan / premiumUntil / planCancelled are optional: without them a user is on the free plan.
// email is the demo login (password: SEED_PASSWORD in server/.env, default "skillswap123"). Never shown publicly.
// ---------------------------------------------------------------------------
const skill = (skillId, level, language = "English") => ({ skillId, language, level });

export const users = [
  {
    id: "u1",
    name: "Nour Haddad",
    email: "nour@skillswap.test",
    bio: "Front-end developer who wants to stop playing the same four guitar chords. Happy to pair on JavaScript or untangle a messy UI.",
    photo: "https://i.pravatar.cc/300?img=47",
    skillsToTeach: [
      skill("s8", "advanced"),
      skill("s10", "advanced"),
      skill("s4", "advanced", "French"),
    ],
    skillsToLearn: [
      skill("s5", "beginner"),
      skill("s3", "beginner"),
      skill("s12", "beginner"),
      skill("s6", "beginner", "French"),
      skill("s11", "intermediate"),
    ],
    location: "Lyon, France",
    joinedAt: "2026-03-02",
  },
  {
    id: "u2",
    name: "Mateo Ruiz",
    email: "mateo@skillswap.test",
    bio: "Session guitarist and native Spanish speaker. Building a portfolio site and stuck on the JavaScript part.",
    photo: "https://i.pravatar.cc/300?img=12",
    skillsToTeach: [
      skill("s5", "advanced"),
      skill("s1", "advanced"),
      skill("s7", "intermediate"),
    ],
    skillsToLearn: [
      skill("s8", "beginner"),
      skill("s10", "beginner"),
    ],
    location: "Lyon, France",
    joinedAt: "2026-01-18",
    plan: "premium",
    premiumUntil: "2027-12-01T00:00:00Z",
  },
  {
    id: "u3",
    name: "Aiko Tanaka",
    email: "aiko@skillswap.test",
    bio: "Translator from Osaka living in Europe. I shoot film on weekends and want to learn to build simple web tools for my work.",
    photo: "https://i.pravatar.cc/300?img=32",
    skillsToTeach: [
      skill("s3", "advanced"),
      skill("s12", "intermediate"),
    ],
    skillsToLearn: [
      skill("s8", "intermediate"),
      skill("s9", "beginner"),
    ],
    location: "Geneva, Switzerland",
    joinedAt: "2026-02-09",
  },
  {
    id: "u4",
    name: "Lucas Bernard",
    email: "lucas@skillswap.test",
    bio: "Pastry chef by day. I want to get comfortable with spreadsheets and the numbers side of running a small bakery.",
    photo: "https://i.pravatar.cc/300?img=15",
    skillsToTeach: [
      skill("s15", "advanced", "French"),
      skill("s2", "advanced"),
      skill("s16", "advanced", "French"),
    ],
    skillsToLearn: [
      skill("s11", "beginner"),
      skill("s20", "beginner", "French"),
    ],
    location: "Paris, France",
    joinedAt: "2025-11-30",
  },
  {
    id: "u5",
    name: "Sara Lindqvist",
    email: "sara@skillswap.test",
    bio: "Yoga teacher and part-time illustrator. Looking for someone patient to teach me piano from scratch.",
    photo: "https://i.pravatar.cc/300?img=44",
    skillsToTeach: [
      skill("s17", "advanced"),
      skill("s13", "advanced"),
    ],
    skillsToLearn: [
      skill("s6", "advanced"),
      skill("s1", "beginner"),
    ],
    location: "Online only",
    joinedAt: "2026-04-21",
  },
  {
    id: "u6",
    name: "Daniel Okoro",
    email: "daniel@skillswap.test",
    bio: "Data analyst who coaches a Saturday running club. Wants to learn photography and to make his dashboards look less like spreadsheets.",
    photo: "https://i.pravatar.cc/300?img=53",
    skillsToTeach: [
      skill("s11", "advanced"),
      skill("s9", "advanced"),
      skill("s18", "intermediate"),
    ],
    skillsToLearn: [
      skill("s12", "beginner"),
      skill("s14", "beginner"),
      skill("s10", "intermediate"),
    ],
    location: "Brussels, Belgium",
    joinedAt: "2026-05-14",
    plan: "premium",
    premiumUntil: "2026-11-01T00:00:00Z", // expired: counts as free
  },
  {
    id: "u7",
    name: "Camille Moreau",
    email: "camille@skillswap.test",
    bio: "Conservatory-trained pianist. I give talks at schools and want to learn Arabic before a trip to Morocco.",
    photo: "https://i.pravatar.cc/300?img=25",
    skillsToTeach: [
      skill("s6", "advanced", "French"),
      skill("s19", "advanced", "French"),
      skill("s2", "advanced"),
    ],
    skillsToLearn: [
      skill("s4", "beginner", "French"),
      skill("s17", "beginner", "French"),
    ],
    location: "Lyon, France",
    joinedAt: "2026-06-03",
  },
  {
    id: "u8",
    name: "Youssef Amrani",
    email: "youssef@skillswap.test",
    bio: "Wedding videographer. I edit in Premiere and DaVinci and want help designing a cleaner booking page.",
    photo: "https://i.pravatar.cc/300?img=59",
    skillsToTeach: [
      skill("s14", "advanced", "French"),
      skill("s12", "advanced", "French"),
      skill("s4", "advanced", "French"),
    ],
    skillsToLearn: [
      skill("s10", "beginner"),
      skill("s19", "intermediate", "French"),
    ],
    location: "Marseille, France",
    joinedAt: "2026-07-27",
  },
  {
    id: "u9",
    name: "Hannah Weiss",
    email: "hannah@skillswap.test",
    bio: "Accountant who helps friends sort out budgets. Learning to cook without meat, and some JavaScript to automate her spreadsheets.",
    photo: "https://i.pravatar.cc/300?img=20",
    skillsToTeach: [
      skill("s20", "advanced"),
      skill("s11", "intermediate"),
    ],
    skillsToLearn: [
      skill("s16", "beginner", "French"),
      skill("s13", "beginner"),
      skill("s8", "beginner"),
    ],
    location: "Zurich, Switzerland",
    joinedAt: "2026-08-11",
  },
  {
    id: "u10",
    name: "Tomás Silva",
    email: "tomas@skillswap.test",
    bio: "Producer and beatmaker. Wants conversational Japanese for a residency in Tokyo next spring, and to build his own beat store site.",
    photo: "https://i.pravatar.cc/300?img=68",
    skillsToTeach: [
      skill("s7", "advanced"),
      skill("s5", "advanced"),
    ],
    skillsToLearn: [
      skill("s3", "intermediate"),
      skill("s15", "beginner"),
      skill("s8", "beginner"),
      skill("s1", "intermediate"),
    ],
    location: "Online only",
    joinedAt: "2026-09-05",
    plan: "premium",
    premiumUntil: "2027-06-01T00:00:00Z",
    planCancelled: true, // keeps Premium until then
  },
  {
    id: "u11",
    name: "Inès Carvalho",
    email: "ines@skillswap.test",
    bio: "Street photographer and weekend guitarist. Moving to Rabat next year, so I want to learn Arabic, plus enough JavaScript to run my own portfolio.",
    photo: "https://i.pravatar.cc/300?img=9",
    skillsToTeach: [
      skill("s12", "advanced"),
      skill("s5", "intermediate"),
      skill("s2", "advanced"),
    ],
    skillsToLearn: [
      skill("s4", "intermediate", "French"),
      skill("s8", "beginner"),
    ],
    location: "Lyon, France",
    joinedAt: "2026-10-08",
  },
  {
    id: "u13",
    name: "Lena Fischer",
    email: "lena@skillswap.test",
    bio: "Guitar teacher who wants to build a site for booking lessons.",
    photo: "https://i.pravatar.cc/300?img=5",
    skillsToTeach: [skill("s5", "advanced"), skill("s6", "intermediate")],
    skillsToLearn: [skill("s8", "beginner"), skill("s10", "beginner")],
    location: "Geneva, Switzerland",
    joinedAt: "2026-10-15",
    plan: "premium",
    premiumUntil: "2027-12-01T00:00:00Z",
  },
  {
    id: "u14",
    name: "Omar Benali",
    email: "omar@skillswap.test",
    bio: "Street food photographer. Learning UI design to launch a small recipe app.",
    photo: "https://i.pravatar.cc/300?img=11",
    skillsToTeach: [skill("s12", "advanced"), skill("s16", "intermediate")],
    skillsToLearn: [skill("s10", "intermediate")],
    location: "Marseille, France",
    joinedAt: "2026-10-20",
  },
  {
    id: "u15",
    name: "Yuki Mori",
    email: "yuki@skillswap.test",
    bio: "Japanese tutor, happy to swap lessons for JavaScript basics.",
    photo: "https://i.pravatar.cc/300?img=16",
    skillsToTeach: [skill("s3", "advanced")],
    skillsToLearn: [skill("s8", "intermediate")],
    location: "Online only",
    joinedAt: "2026-10-28",
  },
  {
    id: "u16",
    name: "Priya Nair",
    email: "priya@skillswap.test",
    bio: "Data analyst and amateur pianist. Wants to learn Arabic before moving to Rabat.",
    photo: "https://i.pravatar.cc/300?img=45",
    skillsToTeach: [skill("s11", "advanced"), skill("s6", "intermediate")],
    skillsToLearn: [skill("s4", "beginner")],
    location: "Paris, France",
    joinedAt: "2026-11-03",
  },
  {
    id: "u17",
    name: "Jonas Berg",
    email: "jonas@skillswap.test",
    bio: "Sound engineer and guitarist who needs help with a portfolio page.",
    photo: "https://i.pravatar.cc/300?img=60",
    skillsToTeach: [skill("s5", "intermediate"), skill("s7", "advanced")],
    skillsToLearn: [skill("s8", "beginner")],
    location: "Brussels, Belgium",
    joinedAt: "2026-11-09",
  },
  // Hasn't confirmed their email yet: can browse, but not swipe, send requests or message.
  {
    id: "u18",
    name: "Nadia Costa",
    email: "nadia@skillswap.test",
    emailVerified: false,
    bio: "Runner looking for a yoga teacher.",
    photo: "https://i.pravatar.cc/300?img=26",
    skillsToTeach: [skill("s18", "intermediate")],
    skillsToLearn: [skill("s17", "beginner")],
    location: "Lyon, France",
    joinedAt: "2026-11-30",
  },
  // Banned account (see adminLogs): hidden from everyone, can't log in.
  {
    id: "u12",
    name: "Max Promo",
    email: "max@skillswap.test",
    bio: "Earn money fast, message me for the link.",
    photo: "",
    skillsToTeach: [skill("s20", "beginner")],
    skillsToLearn: [skill("s8", "beginner")],
    location: "Online only",
    joinedAt: "2026-11-02",
    banned: true,
  },
  // The first admin. Admins are only created here, never by signing up.
  {
    id: "a1",
    name: "Site Admin",
    email: "admin@skillswap.test",
    bio: "",
    photo: "",
    skillsToTeach: [],
    skillsToLearn: [],
    location: "",
    joinedAt: "2025-11-01",
    role: "admin",
  },
];

// ---------------------------------------------------------------------------
// Exchange requests —
// { id, fromUserId, toUserId, skillOffered, skillWanted, message, status, createdAt }
// status: "pending" | "accepted" | "rejected"
// skillOffered = what fromUser teaches; skillWanted = what fromUser wants to learn.
// ---------------------------------------------------------------------------
export const exchangeRequests = [
  {
    id: "r1",
    fromUserId: "u1",
    toUserId: "u2",
    type: "swap",
    skillOffered: "s8",
    skillWanted: "s5",
    message: "I can help with your portfolio site's JavaScript if you can get me past barre chords.",
    status: "accepted",
    createdAt: "2026-10-02T09:14:00Z",
  },
  {
    id: "r2",
    fromUserId: "u3",
    toUserId: "u1",
    type: "swap",
    skillOffered: "s3",
    skillWanted: "s8",
    message: "Would love to trade Japanese conversation for some JavaScript basics.",
    status: "accepted",
    createdAt: "2026-10-20T17:40:00Z",
  },
  {
    id: "r3",
    fromUserId: "u8",
    toUserId: "u1",
    type: "swap",
    skillOffered: "s12",
    skillWanted: "s10",
    message: "Your UI work looks great. I can teach you lighting and composition in return.",
    status: "pending",
    createdAt: "2026-11-14T11:05:00Z",
  },
  {
    id: "r4",
    fromUserId: "u1",
    toUserId: "u10",
    type: "swap",
    skillOffered: "s8",
    skillWanted: "s5",
    message: "I can help you build your beat store site if you teach me some guitar.",
    status: "rejected",
    createdAt: "2026-10-28T08:30:00Z",
  },
  {
    id: "r5",
    fromUserId: "u1",
    toUserId: "u6",
    type: "swap",
    skillOffered: "s10",
    skillWanted: "s11",
    message: "I could help your dashboards look less like spreadsheets if you teach me some data analysis.",
    status: "pending",
    createdAt: "2026-11-16T19:22:00Z",
  },
  {
    id: "r6",
    fromUserId: "u7",
    toUserId: "u1",
    type: "swap",
    skillOffered: "s6",
    skillWanted: "s4",
    message: "Piano for Arabic? I'm a complete beginner but very motivated.",
    status: "accepted",
    createdAt: "2026-09-12T14:00:00Z",
  },
  {
    id: "r7",
    fromUserId: "u4",
    toUserId: "u9",
    type: "swap",
    skillOffered: "s16",
    skillWanted: "s20",
    message: "Vegetarian cooking for budgeting help — deal?",
    status: "accepted",
    createdAt: "2026-10-05T10:10:00Z",
  },
  // Practice: both are learning the same skill (skillOffered === skillWanted).
  {
    id: "r8",
    fromUserId: "u10",
    toUserId: "u1",
    type: "practice",
    skillOffered: "s3",
    skillWanted: "s3",
    message: "Both learning Japanese! Want to do short conversations together on Sundays?",
    status: "pending",
    createdAt: "2026-11-28T18:05:00Z",
  },
  {
    id: "r9",
    fromUserId: "u1",
    toUserId: "u6",
    type: "practice",
    skillOffered: "s12",
    skillWanted: "s12",
    message: "Photo walk? We could both practise composition and compare shots.",
    status: "accepted",
    createdAt: "2026-11-10T09:30:00Z",
  },
  {
    id: "r10",
    fromUserId: "u5",
    toUserId: "u10",
    type: "practice",
    skillOffered: "s1",
    skillWanted: "s1",
    message: "Let's practise Spanish small talk before our trips.",
    status: "accepted",
    createdAt: "2026-11-12T12:00:00Z",
  },
];

// ---------------------------------------------------------------------------
// Sessions — { id, requestId, participants[], date, time, format, location, link, status }
// format: "online" | "in-person"   status: "upcoming" | "completed" | "cancelled" (with cancelledBy, cancelReason)
// `location` is used for in-person sessions, `link` for online ones (the other is null).
// ---------------------------------------------------------------------------
export const sessions = [
  {
    id: "se1",
    requestId: "r1",
    type: "swap",
    participants: ["u1", "u2"],
    date: "2026-10-10",
    time: "18:30",
    format: "in-person",
    location: "Café Mokxa, Lyon",
    link: null,
    status: "completed",
  },
  {
    id: "se2",
    requestId: "r1",
    type: "swap",
    participants: ["u1", "u2"],
    date: "2026-11-21",
    time: "18:30",
    format: "in-person",
    location: "Café Mokxa, Lyon",
    link: null,
    status: "upcoming",
  },
  {
    id: "se3",
    requestId: "r2",
    type: "swap",
    participants: ["u3", "u1"],
    date: "2026-11-26",
    time: "12:00",
    format: "online",
    location: null,
    link: "https://meet.example.com/skillswap-se3",
    status: "upcoming",
  },
  {
    id: "se4",
    requestId: "r6",
    type: "swap",
    participants: ["u7", "u1"],
    date: "2026-09-25",
    time: "17:00",
    format: "in-person",
    location: "Bibliothèque de la Part-Dieu, Lyon",
    link: null,
    status: "completed",
  },
  {
    id: "se5",
    requestId: "r6",
    type: "swap",
    participants: ["u7", "u1"],
    date: "2026-10-30",
    time: "17:00",
    format: "online",
    location: null,
    link: "https://meet.example.com/skillswap-se5",
    status: "completed",
  },
  {
    id: "se6",
    requestId: "r7",
    type: "swap",
    participants: ["u4", "u9"],
    date: "2026-10-18",
    time: "10:00",
    format: "online",
    location: null,
    link: "https://meet.example.com/skillswap-se6",
    status: "completed",
  },
  {
    id: "se7",
    requestId: "r6",
    type: "swap",
    participants: ["u7", "u1"],
    date: "2026-11-17",
    time: "18:00",
    format: "online",
    location: null,
    link: "https://meet.example.com/skillswap-se7",
    status: "upcoming",
  },
  {
    id: "se8",
    requestId: "r9",
    type: "practice",
    participants: ["u1", "u6"],
    date: "2026-11-22",
    time: "14:00",
    format: "in-person",
    location: "Parc de la Tête d'Or, Lyon",
    link: null,
    status: "completed",
  },
  {
    id: "se9",
    requestId: "r10",
    type: "practice",
    participants: ["u5", "u10"],
    date: "2026-12-20",
    time: "17:30",
    format: "online",
    location: null,
    link: "https://meet.example.com/skillswap-se9",
    status: "upcoming",
  },
  {
    id: "se11",
    requestId: "r7",
    type: "swap",
    participants: ["u4", "u9"],
    date: "2026-10-25",
    time: "10:00",
    format: "online",
    location: null,
    link: "https://meet.jit.si/SkillSwap-demo-se11",
    status: "completed",
  },
  {
    id: "se12",
    requestId: "r7",
    type: "swap",
    participants: ["u4", "u9"],
    date: "2026-11-01",
    time: "10:00",
    format: "online",
    location: null,
    link: "https://meet.jit.si/SkillSwap-demo-se12",
    status: "completed",
  },
  {
    id: "se13",
    requestId: "r7",
    type: "swap",
    participants: ["u4", "u9"],
    date: "2026-11-08",
    time: "10:00",
    format: "online",
    location: null,
    link: "https://meet.jit.si/SkillSwap-demo-se13",
    status: "completed",
  },
  {
    id: "se14",
    requestId: "r7",
    type: "swap",
    participants: ["u4", "u9"],
    date: "2026-11-15",
    time: "10:00",
    format: "online",
    location: null,
    link: "https://meet.jit.si/SkillSwap-demo-se14",
    status: "completed",
  },
  {
    id: "se15",
    requestId: "r9",
    type: "practice",
    participants: ["u1", "u6"],
    date: "2026-12-18",
    time: "18:00",
    format: "online",
    location: null,
    link: "https://meet.jit.si/SkillSwap-demo-se15",
    status: "upcoming",
  },
  {
    id: "se16",
    requestId: "r2",
    type: "swap",
    participants: ["u3", "u1"],
    date: "2026-11-12",
    time: "12:00",
    format: "in-person",
    location: "Café Papon, Geneva",
    link: null,
    status: "cancelled",
    cancelledBy: "u3",
    cancelReason: "I have to work that day, sorry!",
  },
];

// ---------------------------------------------------------------------------
// Reviews — { id, sessionId, reviewerId, revieweeId, rating (1–5), comment, createdAt }
// ---------------------------------------------------------------------------
export const reviews = [
  {
    id: "rv1",
    sessionId: "se1",
    reviewerId: "u1",
    revieweeId: "u2",
    rating: 5,
    comment: "Mateo broke barre chords down into steps I could practise at home. Left with a clear plan.",
    createdAt: "2026-10-11T08:00:00Z",
  },
  {
    id: "rv2",
    sessionId: "se1",
    reviewerId: "u2",
    revieweeId: "u1",
    rating: 5,
    comment: "Fixed my nav menu in twenty minutes and explained why it was broken. Very clear teacher.",
    createdAt: "2026-10-11T21:15:00Z",
  },
  {
    id: "rv3",
    sessionId: "se4",
    reviewerId: "u7",
    revieweeId: "u1",
    rating: 4,
    comment: "Great intro to the Arabic alphabet. I'd have liked a bit more speaking practice.",
    createdAt: "2026-09-26T10:30:00Z",
  },
  {
    id: "rv4",
    sessionId: "se4",
    reviewerId: "u1",
    revieweeId: "u7",
    rating: 5,
    comment: "Camille is patient and organised — brought sheet music sized for an absolute beginner.",
    createdAt: "2026-09-26T12:00:00Z",
  },
  {
    id: "rv5",
    sessionId: "se5",
    reviewerId: "u7",
    revieweeId: "u1",
    rating: 5,
    comment: "Second session was even better. Reading short words already.",
    createdAt: "2026-10-31T09:45:00Z",
  },
  {
    id: "rv6",
    sessionId: "se6",
    reviewerId: "u9",
    revieweeId: "u4",
    rating: 4,
    comment: "Lucas's lentil dish is now on my weekly rotation. Session ran a little long.",
    createdAt: "2026-10-19T18:00:00Z",
  },
  {
    id: "rv7",
    sessionId: "se6",
    reviewerId: "u4",
    revieweeId: "u9",
    rating: 5,
    comment: "Hannah made my bakery's numbers make sense. Gave me a spreadsheet I actually use.",
    createdAt: "2026-10-19T19:20:00Z",
  },
  {
    id: "rv8",
    sessionId: "se8",
    reviewerId: "u6",
    revieweeId: "u1",
    rating: 5,
    comment: "Great practice partner. We set each other small photo challenges and it really worked.",
    createdAt: "2026-11-22T20:00:00Z",
  },
  {
    id: "rv9",
    sessionId: "se11",
    reviewerId: "u4",
    revieweeId: "u9",
    rating: 5,
    comment: "Clear budget template, and checks that I really use it.",
    createdAt: "2026-10-25T18:00:00Z",
  },
  {
    id: "rv10",
    sessionId: "se12",
    reviewerId: "u4",
    revieweeId: "u9",
    rating: 4,
    comment: "We went a bit fast today, but I learned a lot.",
    createdAt: "2026-11-01T18:00:00Z",
  },
  {
    id: "rv11",
    sessionId: "se13",
    reviewerId: "u4",
    revieweeId: "u9",
    rating: 5,
    comment: "Explained interest rates with bread. Perfect.",
    createdAt: "2026-11-08T18:00:00Z",
  },
  {
    id: "rv12",
    sessionId: "se14",
    reviewerId: "u4",
    revieweeId: "u9",
    rating: 5,
    comment: "Always prepared and kind.",
    createdAt: "2026-11-15T18:00:00Z",
  },
];

// ---------------------------------------------------------------------------
// Reports — { id, reporterId, reportedId, reason, description, status, createdAt, closedBy, closedAt }
// status: "open" | "resolved" | "dismissed"
// ---------------------------------------------------------------------------
export const reports = [
  {
    id: "rp1",
    reporterId: "u2",
    reportedId: "u12",
    reason: "spam",
    description: "Sends the same money-making link to everyone.",
    status: "resolved",
    createdAt: "2026-11-05T10:00:00Z",
    closedBy: "a1",
    closedAt: "2026-11-06T08:00:00Z",
  },
  {
    id: "rp2",
    reporterId: "u3",
    reportedId: "u8",
    reason: "no-show",
    description: "We agreed on a call and they never joined or answered afterwards.",
    status: "open",
    createdAt: "2026-11-24T19:30:00Z",
  },
  {
    id: "rp3",
    reporterId: "u9",
    reportedId: "u10",
    reason: "harassment",
    description: "Kept messaging me after I said I wasn't interested in a swap.",
    status: "open",
    createdAt: "2026-11-27T21:10:00Z",
  },
  {
    id: "rp4",
    reporterId: "u7",
    reportedId: "u5",
    reason: "fake",
    description: "I thought the photo was copied from somewhere, but it seems fine.",
    status: "dismissed",
    createdAt: "2026-11-15T09:20:00Z",
    closedBy: "a1",
    closedAt: "2026-11-15T15:00:00Z",
  },
];

// ---------------------------------------------------------------------------
// Blocks — { id, blockerId, blockedId, createdAt }: hides both people from each other
// ---------------------------------------------------------------------------
export const blocks = [{ id: "b1", blockerId: "u9", blockedId: "u10", createdAt: "2026-11-27T21:12:00Z" }];

// ---------------------------------------------------------------------------
// Admin log — { id, adminId, action, targetId, details, createdAt }
// ---------------------------------------------------------------------------
export const adminLogs = [
  { id: "al1", adminId: "a1", action: "user.ban", targetId: "u12", details: "Spam links", createdAt: "2026-11-06T07:59:00Z" },
  { id: "al2", adminId: "a1", action: "report.resolved", targetId: "rp1", details: "Report about u12 (spam)", createdAt: "2026-11-06T08:00:00Z" },
  { id: "al3", adminId: "a1", action: "report.dismissed", targetId: "rp4", details: "Report about u5 (fake)", createdAt: "2026-11-15T15:00:00Z" },
];

// ---------------------------------------------------------------------------
// Swipes — { id, from, to, liked, createdAt }. Two likes in opposite directions are a mutual match.
// ---------------------------------------------------------------------------
export const swipes = [
  // Nour and Inès liked each other: shown under Mutual likes.
  { id: "sw1", from: "u1", to: "u11", liked: true, createdAt: "2026-11-25T18:00:00Z" },
  { id: "sw2", from: "u11", to: "u1", liked: true, createdAt: "2026-11-26T08:30:00Z" },
  // Already like Nour: swiping right on them makes a match.
  { id: "sw3", from: "u13", to: "u1", liked: true, createdAt: "2026-11-27T12:00:00Z" },
  { id: "sw4", from: "u9", to: "u1", liked: true, createdAt: "2026-11-28T09:00:00Z" },
  { id: "sw5", from: "u15", to: "u1", liked: false, createdAt: "2026-11-28T10:00:00Z" },
  { id: "sw6", from: "u2", to: "u3", liked: false, createdAt: "2026-11-20T10:00:00Z" },
  // Nour's passes, for the Passed list (Premium: locked for her until a demo upgrade).
  // Lena already likes Nour, so "Like" on her there makes a match.
  { id: "sw7", from: "u1", to: "u13", liked: false, createdAt: "2026-12-02T19:15:00Z" },
  { id: "sw8", from: "u1", to: "u14", liked: false, createdAt: "2026-12-03T08:40:00Z" },
  { id: "sw9", from: "u1", to: "u16", liked: false, createdAt: "2026-12-04T17:05:00Z" },
  { id: "sw10", from: "u1", to: "u17", liked: false, createdAt: "2026-12-05T12:30:00Z" },
  // Tomás (Premium) passed on Nour: his Passed list shows her.
  { id: "sw11", from: "u10", to: "u1", liked: false, createdAt: "2026-12-01T21:00:00Z" },
];

// ---------------------------------------------------------------------------
// Conversations — { id (both user ids, sorted), participants, seq, reads, lastMessage, lastMessageAt }
// Messages are numbered by seq; reads says up to which number each person has read.
// ---------------------------------------------------------------------------
export const conversations = [
  {
    id: "u1:u2",
    participants: ["u1", "u2"],
    seq: 6,
    reads: { u1: 5, u2: 6 },
    lastMessage: { text: "Shall we plan the next one?", senderId: "u2" },
    lastMessageAt: "2026-11-29T09:41:00Z",
  },
  {
    id: "u1:u3",
    participants: ["u1", "u3"],
    seq: 3,
    reads: { u1: 3, u3: 3 },
    lastMessage: { text: "がんばって!", senderId: "u3" },
    lastMessageAt: "2026-11-22T12:21:00Z",
  },
  {
    id: "u1:u11",
    participants: ["u1", "u11"],
    seq: 2,
    reads: { u1: 0, u11: 2 },
    lastMessage: { text: "Would you swap JavaScript for photography?", senderId: "u11" },
    lastMessageAt: "2026-11-26T08:36:00Z",
  },
  {
    id: "u10:u5",
    participants: ["u10", "u5"],
    seq: 2,
    reads: { u5: 2, u10: 2 },
    lastMessage: { text: "¡Sí! Domingo a las 17:30.", senderId: "u10" },
    lastMessageAt: "2026-11-30T16:05:00Z",
  },
];

export const messages = [
  { id: "m1", conversationId: "u1:u2", seq: 1, senderId: "u2", text: "Hi Nour! Saturday at Café Mokxa again?", createdAt: "2026-11-18T17:02:00Z" },
  { id: "m2", conversationId: "u1:u2", seq: 2, senderId: "u1", text: "Yes, same time works for me.", createdAt: "2026-11-18T17:10:00Z" },
  { id: "m3", conversationId: "u1:u2", seq: 3, senderId: "u2", text: "I'll bring the printed chord charts.", createdAt: "2026-11-18T17:12:00Z" },
  { id: "m4", conversationId: "u1:u2", seq: 4, senderId: "u1", text: "Perfect. I'll have your nav menu ready to look at.", createdAt: "2026-11-18T17:15:00Z" },
  { id: "m5", conversationId: "u1:u2", seq: 5, senderId: "u2", text: "Thanks for the last session, the menu works now!", createdAt: "2026-11-29T09:40:00Z" },
  { id: "m6", conversationId: "u1:u2", seq: 6, senderId: "u2", text: "Shall we plan the next one?", createdAt: "2026-11-29T09:41:00Z" },
  { id: "m7", conversationId: "u1:u3", seq: 1, senderId: "u3", text: "Could we start with greetings and numbers?", createdAt: "2026-11-22T12:00:00Z" },
  { id: "m8", conversationId: "u1:u3", seq: 2, senderId: "u1", text: "Great idea. I'll review hiragana before.", createdAt: "2026-11-22T12:20:00Z" },
  { id: "m9", conversationId: "u1:u3", seq: 3, senderId: "u3", text: "がんばって!", createdAt: "2026-11-22T12:21:00Z" },
  { id: "m10", conversationId: "u1:u11", seq: 1, senderId: "u11", text: "Nice to match with you!", createdAt: "2026-11-26T08:35:00Z" },
  { id: "m11", conversationId: "u1:u11", seq: 2, senderId: "u11", text: "Would you swap JavaScript for photography?", createdAt: "2026-11-26T08:36:00Z" },
  { id: "m12", conversationId: "u10:u5", seq: 1, senderId: "u5", text: "¿Listo para practicar?", createdAt: "2026-11-30T16:00:00Z" },
  { id: "m13", conversationId: "u10:u5", seq: 2, senderId: "u10", text: "¡Sí! Domingo a las 17:30.", createdAt: "2026-11-30T16:05:00Z" },
];

// ---------------------------------------------------------------------------
// Notifications — { id, userId, type, actorId, text, page, read, createdAt, key? }
// ---------------------------------------------------------------------------
export const notifications = [
  { id: "n1", userId: "u1", type: "message", actorId: "u2", text: "New message from Mateo Ruiz.", page: "chat", read: false, createdAt: "2026-11-29T09:41:00Z", key: "message:u1:u2" },
  { id: "n2", userId: "u1", type: "request_new", actorId: "u10", text: "Tomás Silva sent you a practice request.", page: "requests", read: false, createdAt: "2026-11-28T18:05:00Z" },
  { id: "n3", userId: "u1", type: "match", actorId: "u11", text: "You and Inès Carvalho liked each other. It's a match!", page: "swipe", read: false, createdAt: "2026-11-26T08:30:00Z", key: "match:u1:u11" },
  { id: "n4", userId: "u1", type: "review", actorId: "u6", text: "Daniel Okoro left you a review.", page: "profile", read: true, createdAt: "2026-11-22T20:00:00Z" },
  { id: "n5", userId: "u1", type: "message", actorId: "u11", text: "New message from Inès Carvalho.", page: "chat", read: false, createdAt: "2026-11-26T08:36:00Z", key: "message:u1:u11" },
  { id: "n6", userId: "u2", type: "report_reviewed", actorId: null, text: "An admin reviewed your report. Thank you for telling us.", page: "home", read: true, createdAt: "2026-11-06T08:00:00Z" },
];
