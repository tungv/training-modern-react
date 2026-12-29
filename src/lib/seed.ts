import type { Label, Location, Person, Thread } from "./types";

/**
 * Deterministic demo data. Every mailbox starts from the same content so
 * end-to-end tests can rely on it; only the timestamps are relative to "now".
 */

export const SEED_LABELS: Label[] = [
  { id: "work", name: "Work" },
  { id: "personal", name: "Personal" },
  { id: "receipts", name: "Receipts" },
  { id: "travel", name: "Travel" },
];

const people = {
  amara: { name: "Amara Okafor", email: "amara@northwind.example" },
  jonas: { name: "Jonas Lindqvist", email: "jonas@northwind.example" },
  priya: { name: "Priya Raman", email: "priya@northwind.example" },
  theo: { name: "Theo Marchetti", email: "theo@harbourstudio.example" },
  mei: { name: "Mei Tanaka", email: "mei.tanaka@fieldnotes.example" },
  sam: { name: "Sam Whitlock", email: "sam.whitlock@family.example" },
  kiwi: { name: "Kiwi Air", email: "bookings@kiwiair.example" },
  grove: { name: "Grove Market", email: "orders@grovemarket.example" },
  ledger: { name: "Ledgerly", email: "billing@ledgerly.example" },
  digest: { name: "Frontend Weekly", email: "hello@frontendweekly.example" },
  trail: { name: "Trailhead Club", email: "events@trailhead.example" },
  dana: { name: "Dana Kowalski", email: "dana@northwind.example" },
} satisfies Record<string, Person>;

type SeedMessage = { from: Person | "me"; body: string; hoursAgo: number };
type SeedThread = {
  subject: string;
  location?: Location;
  starred?: boolean;
  unread?: boolean;
  labels?: string[];
  messages: SeedMessage[];
};

const handwritten: SeedThread[] = [
  {
    subject: "Q3 roadmap review — notes and next steps",
    unread: true,
    starred: true,
    labels: ["work"],
    messages: [
      {
        from: people.amara,
        hoursAgo: 30,
        body: "Hi team,\n\nThanks for a productive roadmap review. The short version: checkout redesign stays in Q3, the loyalty programme moves to Q4, and we need an owner for the performance budget.\n\nCould everyone add their estimates to the planning doc by Thursday?",
      },
      {
        from: "me",
        hoursAgo: 27,
        body: "Thanks Amara. I can own the performance budget. I'll draft targets for LCP and INP and share them before Thursday.",
      },
      {
        from: people.amara,
        hoursAgo: 1,
        body: "Perfect, that's a load off. Let's review your draft in Friday's sync.",
      },
    ],
  },
  {
    subject: "Design handoff: onboarding flow v2",
    unread: true,
    labels: ["work"],
    messages: [
      {
        from: people.theo,
        hoursAgo: 2,
        body: "Hello,\n\nThe onboarding flow is ready for handoff. Three screens changed since the last review: the welcome step, the workspace picker and the invite form.\n\nThe invite form now validates each address as you type, so please check the error states with a screen reader before we ship.",
      },
    ],
  },
  {
    subject: "Your flight to Wellington is confirmed",
    unread: true,
    labels: ["travel"],
    messages: [
      {
        from: people.kiwi,
        hoursAgo: 3,
        body: "Booking reference PGN482.\n\nSydney (SYD) to Wellington (WLG), departing Saturday 09:15 and arriving 14:30 local time. One checked bag is included.\n\nOnline check-in opens 24 hours before departure.",
      },
    ],
  },
  {
    subject: "Lunch on Friday?",
    labels: ["personal"],
    messages: [
      {
        from: people.sam,
        hoursAgo: 5,
        body: "Are you free for lunch on Friday? There's a new dumpling place near the station that I've been meaning to try.",
      },
      {
        from: "me",
        hoursAgo: 4,
        body: "Yes! 12:30 works for me. I'll book a table for two.",
      },
    ],
  },
  {
    subject: "Receipt for your order #48213",
    labels: ["receipts"],
    messages: [
      {
        from: people.grove,
        hoursAgo: 7,
        body: "Thanks for shopping with Grove Market.\n\nSourdough loaf × 1\nFree-range eggs × 12\nOat milk × 2\n\nTotal: $31.40, paid with the card ending 4417.",
      },
    ],
  },
  {
    subject: "Accessibility audit findings",
    unread: true,
    starred: true,
    labels: ["work"],
    messages: [
      {
        from: people.priya,
        hoursAgo: 9,
        body: "I finished the audit of the account pages. The main findings:\n\n1. Two icon buttons have no accessible name.\n2. The error summary is not announced after a failed submit.\n3. Focus is lost when the settings dialog closes.\n\nNone of these are hard to fix, but they block the release checklist.",
      },
    ],
  },
  {
    subject: "Invoice INV-2207 is ready",
    labels: ["receipts", "work"],
    messages: [
      {
        from: people.ledger,
        hoursAgo: 12,
        body: "Your invoice for the Team plan (12 seats) is ready. The amount of $348.00 will be charged on the 1st.\n\nYou can download a PDF copy from the billing page.",
      },
    ],
  },
  {
    subject: "This week: streaming, Suspense and the static shell",
    messages: [
      {
        from: people.digest,
        hoursAgo: 20,
        body: "In this issue: how partial prerendering changes the way we think about loading states, a field guide to useActionState, and why your largest contentful paint is probably a font.",
      },
    ],
  },
  {
    subject: "Saturday hike: Blue Gum loop",
    labels: ["personal"],
    messages: [
      {
        from: people.trail,
        hoursAgo: 26,
        body: "We're walking the Blue Gum loop this Saturday. It's about 11 km with one steep climb. Meet at the car park at 7:30 and bring at least two litres of water.",
      },
    ],
  },
  {
    subject: "Interview panel for the senior engineer role",
    unread: true,
    labels: ["work"],
    messages: [
      {
        from: people.jonas,
        hoursAgo: 28,
        body: "We have four candidates for the senior engineer role next week. Could you join the panel for the system design interviews on Tuesday and Wednesday afternoon?",
      },
      {
        from: people.dana,
        hoursAgo: 25,
        body: "I can cover Tuesday. Happy to share the rubric we used last round.",
      },
    ],
  },
  {
    subject: "Field notes from the usability sessions",
    labels: ["work"],
    messages: [
      {
        from: people.mei,
        hoursAgo: 33,
        body: "Five sessions done. The clearest pattern: people expect search to stay where they left it when they come back from a result. Three of five participants re-typed their query.",
      },
    ],
  },
  {
    subject: "Hotel booking — two nights in Wellington",
    labels: ["travel", "receipts"],
    messages: [
      {
        from: people.kiwi,
        hoursAgo: 40,
        body: "Your stay at Harbour View is confirmed for two nights, arriving Saturday. Breakfast is included and check-in is from 2 pm.",
      },
    ],
  },
  {
    subject: "Retro actions: keep, stop, start",
    labels: ["work"],
    messages: [
      {
        from: people.dana,
        hoursAgo: 50,
        body: "Notes from the retro.\n\nKeep: pairing on reviews.\nStop: merging on Friday afternoon.\nStart: writing a short test plan before we open a pull request.",
      },
    ],
  },
  {
    subject: "Mum's birthday plans",
    starred: true,
    labels: ["personal"],
    messages: [
      {
        from: people.sam,
        hoursAgo: 55,
        body: "I was thinking we could take her to the botanic garden and then dinner at the Italian place. Can you bring the cake?",
      },
    ],
  },
  {
    subject: "Contract renewal for Harbour Studio",
    location: "archive",
    labels: ["work"],
    messages: [
      {
        from: people.theo,
        hoursAgo: 120,
        body: "Attached is the countersigned renewal for another twelve months. Thanks for turning it around so quickly.",
      },
    ],
  },
  {
    subject: "Your parcel has been delivered",
    location: "archive",
    labels: ["receipts"],
    messages: [
      {
        from: people.grove,
        hoursAgo: 140,
        body: "Your parcel was left in a safe place at the front door at 2:14 pm.",
      },
    ],
  },
  {
    subject: "Win a year of free coffee!!!",
    location: "trash",
    messages: [
      {
        from: { name: "Bean Blast", email: "promo@beanblast.example" },
        hoursAgo: 60,
        body: "Click now to claim your prize. Offer ends at midnight.",
      },
    ],
  },
  {
    subject: "Offsite agenda proposal",
    location: "sent",
    labels: ["work"],
    messages: [
      {
        from: "me",
        hoursAgo: 44,
        body: "Hi Jonas,\n\nHere's a first pass at the offsite agenda: a morning of planning, an afternoon workshop on testing, and a team dinner. Let me know what you'd change.",
      },
    ],
  },
  {
    subject: "Notes for the performance budget",
    location: "drafts",
    labels: ["work"],
    messages: [
      {
        from: "me",
        hoursAgo: 6,
        body: "Targets to propose: LCP under 2.5 s, INP under 200 ms, CLS under 0.1.",
      },
    ],
  },
];

/** Generated filler so the inbox is long enough to paginate. */
const fillerTopics = [
  "Weekly metrics summary",
  "Standup notes",
  "Release checklist",
  "Customer feedback digest",
  "Build pipeline report",
  "Design critique recap",
  "Support queue highlights",
  "Security bulletin",
];
const fillerSenders = [people.jonas, people.priya, people.dana, people.mei];

const filler: SeedThread[] = Array.from({ length: 16 }, (_, index) => {
  const topic = fillerTopics[index % fillerTopics.length];
  const sender = fillerSenders[index % fillerSenders.length];
  const week = 30 - index;
  return {
    subject: `${topic} — week ${week}`,
    labels: index % 3 === 0 ? ["work"] : [],
    messages: [
      {
        from: sender,
        hoursAgo: 72 + index * 9,
        body: `Here is the ${topic.toLowerCase()} for week ${week}. Nothing needs your attention, but the details are below if you want them.\n\nReply to this message if anything looks off.`,
      },
    ],
  };
});

export function buildSeedThreads(owner: Person, now: number): Thread[] {
  return [...handwritten, ...filler].map((seed, threadIndex) => {
    const id = `t${threadIndex + 1}`;
    const messages = seed.messages.map((message, messageIndex) => {
      const from = message.from === "me" ? owner : message.from;
      const first = seed.messages[0].from;
      const to =
        message.from === "me"
          ? [first === "me" ? people.jonas : first]
          : [owner];
      return {
        id: `${id}-m${messageIndex + 1}`,
        from,
        to,
        body: message.body,
        sentAt: new Date(now - message.hoursAgo * 3_600_000).toISOString(),
      };
    });
    return {
      id,
      subject: seed.subject,
      location: seed.location ?? "inbox",
      previousLocation: null,
      starred: seed.starred ?? false,
      unread: seed.unread ?? false,
      labelIds: seed.labels ?? [],
      messages,
      updatedAt: messages[messages.length - 1].sentAt,
    };
  });
}
