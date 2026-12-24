// All landing-page copy and numbers live here. Edit this file, not the components.

export const BRAND = {
  name: "Illmora",
  tagline: "Run Your Academy. Not Your Administration.",
  subline:
    "An all-in-one academy management platform for Quran and Islamic education academies: scheduling, attendance, lesson reports and progress, in one place.",
};

export const NAV = [
  { href: "#features", label: "Features" },
  { href: "#portals", label: "Portals" },
  { href: "#how", label: "How it works" },
  { href: "#pricing", label: "Pricing" },
  { href: "#faq", label: "FAQ" },
];

export const PAIN_POINTS = [
  "Class times scattered across WhatsApp groups",
  "Student records in spreadsheets nobody trusts",
  "Reminders sent by hand, every single day",
  "Attendance and progress in separate documents",
  "Teachers and admins coordinating by message",
  "No clear picture of who learned what, and when",
];

export const FEATURES = [
  {
    icon: "calendar",
    title: "Scheduling that understands time zones",
    body: "One-to-one and group classes, recurring weekly schedules, and conflict detection. Every class shows in each person's own local time, including daylight-saving changes.",
  },
  {
    icon: "check",
    title: "Attendance in two taps",
    body: "Present, absent, late or excused, recorded per student per class, with full history for every learner.",
  },
  {
    icon: "book",
    title: "Lesson reports and progress",
    body: "Teachers record the topic, progress and notes after each lesson. Students and academies see a clear timeline, with progress categories that fit Qaida, Tajweed or Hifz.",
  },
  {
    icon: "users",
    title: "Students and teachers, organised",
    body: "Profiles, course assignments, teacher availability and leave in one place, with guardian details kept private to the academy admin.",
  },
  {
    icon: "bell",
    title: "Reminders and notifications",
    body: "In-app and email alerts when classes are scheduled, moved or cancelled, with reminders before each lesson.",
  },
  {
    icon: "shield",
    title: "Built for privacy from day one",
    body: "Every academy is fully isolated from every other. Access is enforced in the database, not just hidden in the interface.",
  },
] as const;

export const PORTALS = [
  {
    role: "Academy Admin",
    line: "Run the whole academy from one dashboard.",
    items: ["Students, teachers and courses", "Class scheduling and make-ups", "Attendance and lesson reports", "Academy-wide reports"],
  },
  {
    role: "Teacher",
    line: "Your day, ready when you open it.",
    items: ["Today's and upcoming classes", "One-click join link", "Mark attendance", "Write lesson reports"],
  },
  {
    role: "Student",
    line: "Know what is next and how you are doing.",
    items: ["Upcoming classes in local time", "Class history", "Progress and teacher notes", "Academy announcements"],
  },
  {
    role: "Platform",
    line: "For the Illmora team: manage academies safely.",
    items: ["Create and suspend academies", "Usage overview", "Audited support access", "Platform settings"],
  },
];

export const STEPS = [
  { title: "Set up your academy", body: "We create your academy workspace, with its own time zone and settings." },
  { title: "Invite teachers and students", body: "Add people by invitation. Each person sees only what their role allows." },
  { title: "Schedule classes", body: "Create one-to-one or group classes, once or on a weekly schedule." },
  { title: "Teach, record, review", body: "Teachers mark attendance and write lesson reports. You see progress as it happens." },
];

export const WHY = [
  { title: "Made for Quran academies", body: "Progress tracking that fits Qaida, Tajweed and Hifz, not a generic school tool." },
  { title: "International by default", body: "Teachers in one country, students in another, all seeing the right local time." },
  { title: "Your data stays yours", body: "Strict separation between academies, and no student fee collection or accounting tangled in." },
  { title: "Simple to adopt", body: "Replace the WhatsApp-and-spreadsheet routine without retraining your whole team." },
];

export type Plan = {
  name: string;
  price: string;
  blurb: string;
  students: string;
  teachers: string;
  highlight?: boolean;
  points: string[];
};

// Founding prices are proposals and will be confirmed with the first academies.
export const PLANS: Plan[] = [
  {
    name: "Starter",
    price: "$19",
    blurb: "For small academies getting organised.",
    students: "Up to 50 students",
    teachers: "5 teachers",
    points: ["Student and teacher portals", "Class scheduling", "Attendance", "Lesson reports", "Email and in-app notifications"],
  },
  {
    name: "Growth",
    price: "$39",
    blurb: "For academies that are scaling up.",
    students: "Up to 200 students",
    teachers: "15 teachers",
    highlight: true,
    points: ["Everything in Starter", "Group and recurring classes", "Teacher availability and leave", "Progress tracking", "Operational reports"],
  },
  {
    name: "Professional",
    price: "$79",
    blurb: "For established, multi-teacher academies.",
    students: "Up to 750 students",
    teachers: "40 teachers",
    points: ["Everything in Growth", "Advanced reports", "Priority support", "Early access to new modules"],
  },
];

export const COMING_NEXT = [
  "Live video classrooms",
  "Class recordings",
  "Parent / guardian access",
  "Homework management",
  "WhatsApp notifications",
  "Academy branding",
];

export const FAQS = [
  {
    q: "Is Illmora available now?",
    a: "Illmora is in early access. We are onboarding a small number of academies first so we can build around real workflows. Request access and we will contact you.",
  },
  {
    q: "Does it handle student fees or payments?",
    a: "No. Illmora manages academics and operations: scheduling, attendance, lesson reports and progress. It does not collect tuition or run academy accounting.",
  },
  {
    q: "Can my teachers and students be in different countries?",
    a: "Yes. Classes are stored against proper time zones, so everyone sees the correct local time, including when daylight saving changes.",
  },
  {
    q: "How is our data kept separate from other academies?",
    a: "Each academy is isolated, and access rules are enforced at the database level. A teacher or admin from one academy cannot see another academy's data.",
  },
  {
    q: "Do I need to use a specific video tool?",
    a: "Not at launch. You attach your own meeting link (Zoom, Google Meet and similar) to each class. Built-in live classrooms and recordings are planned for a later release.",
  },
  {
    q: "What will it cost?",
    a: "Founding academies get early pricing, shown above, which we confirm when you join. There is no charge to request access.",
  },
];

export const FOOTER_LINKS = [
  { href: "#features", label: "Features" },
  { href: "#pricing", label: "Pricing" },
  { href: "#faq", label: "FAQ" },
  { href: "/early-access", label: "Request access" },
];
