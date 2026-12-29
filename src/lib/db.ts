import "server-only";
import { mkdirSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { DatabaseSync, type SQLInputValue } from "node:sqlite";
import { io } from "next/cache";
import { buildSeedThreads, SEED_LABELS } from "./seed";
import {
  PAGE_SIZE,
  type Folder,
  type FolderCounts,
  type Label,
  type Location,
  type Message,
  type Person,
  type Thread,
  type ThreadSummary,
  type User,
} from "./types";

/**
 * Local storage: one SQLite file (Node's built-in `node:sqlite`, no native
 * dependency), holding one mailbox per signed-in user.
 *
 * Storage is deliberately not the point of this app. Every function is async
 * and waits a little, so the UI has to deal with latency the way it would with
 * a networked database or API. Tune it with MAIL_LATENCY (a multiplier,
 * 0 = off). The file lives at DATABASE_PATH (default .data/pigeon.db); delete
 * it to start again from the seed data.
 */

const SCHEMA = `
  PRAGMA journal_mode = WAL;
  PRAGMA foreign_keys = ON;

  CREATE TABLE IF NOT EXISTS mailboxes (
    user_id   TEXT PRIMARY KEY,
    name      TEXT NOT NULL,
    email     TEXT NOT NULL,
    sequence  INTEGER NOT NULL
  );

  CREATE TABLE IF NOT EXISTS threads (
    user_id            TEXT NOT NULL REFERENCES mailboxes(user_id) ON DELETE CASCADE,
    id                 TEXT NOT NULL,
    subject            TEXT NOT NULL,
    location           TEXT NOT NULL,
    previous_location  TEXT,
    starred            INTEGER NOT NULL DEFAULT 0,
    unread             INTEGER NOT NULL DEFAULT 0,
    updated_at         TEXT NOT NULL,
    PRIMARY KEY (user_id, id)
  );
  CREATE INDEX IF NOT EXISTS threads_by_location
    ON threads (user_id, location, updated_at DESC);

  CREATE TABLE IF NOT EXISTS messages (
    user_id     TEXT NOT NULL,
    thread_id   TEXT NOT NULL,
    id          TEXT NOT NULL,
    position    INTEGER NOT NULL,
    from_name   TEXT NOT NULL,
    from_email  TEXT NOT NULL,
    recipients  TEXT NOT NULL,
    body        TEXT NOT NULL,
    sent_at     TEXT NOT NULL,
    PRIMARY KEY (user_id, thread_id, id),
    FOREIGN KEY (user_id, thread_id) REFERENCES threads(user_id, id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS labels (
    user_id   TEXT NOT NULL REFERENCES mailboxes(user_id) ON DELETE CASCADE,
    id        TEXT NOT NULL,
    name      TEXT NOT NULL,
    position  INTEGER NOT NULL,
    PRIMARY KEY (user_id, id)
  );

  CREATE TABLE IF NOT EXISTS thread_labels (
    user_id    TEXT NOT NULL,
    thread_id  TEXT NOT NULL,
    label_id   TEXT NOT NULL,
    PRIMARY KEY (user_id, thread_id, label_id),
    FOREIGN KEY (user_id, thread_id) REFERENCES threads(user_id, id) ON DELETE CASCADE,
    FOREIGN KEY (user_id, label_id) REFERENCES labels(user_id, id) ON DELETE CASCADE
  );
`;

// One connection per server process, kept across dev hot reloads.
const globalStore = globalThis as { __pigeonDatabase?: DatabaseSync };

function db() {
  if (!globalStore.__pigeonDatabase) {
    const path = resolve(
      /* turbopackIgnore: true */ process.env.DATABASE_PATH ?? ".data/pigeon.db",
    );
    mkdirSync(dirname(path), { recursive: true });
    const database = new DatabaseSync(path);
    database.exec(SCHEMA);
    globalStore.__pigeonDatabase = database;
  }
  return globalStore.__pigeonDatabase;
}

type Row = Record<string, string | number | null>;

function all(sql: string, ...params: SQLInputValue[]) {
  return db().prepare(sql).all(...params) as Row[];
}

function get(sql: string, ...params: SQLInputValue[]) {
  return db().prepare(sql).get(...params) as Row | undefined;
}

function run(sql: string, ...params: SQLInputValue[]) {
  return db().prepare(sql).run(...params);
}

function transaction<T>(work: () => T): T {
  db().exec("BEGIN IMMEDIATE");
  try {
    const result = work();
    db().exec("COMMIT");
    return result;
  } catch (error) {
    db().exec("ROLLBACK");
    throw error;
  }
}

const latency = Number(process.env.MAIL_LATENCY ?? "1");

/**
 * Called first by every query and mutation. `node:sqlite` is synchronous, so
 * `await io()` is how Next.js learns that real I/O follows and that the caller
 * must not be prerendered into the static shell. Then comes the fake latency.
 */
async function wait(ms: number) {
  await io();
  await new Promise((resolve) => setTimeout(resolve, ms * latency));
}

/** `?, ?, ?` for an IN (...) list. */
function marks(values: unknown[]) {
  return values.map(() => "?").join(", ");
}

// ------------------------------------------------------------- mailboxes --

function insertThread(userId: string, thread: Thread) {
  run(
    `INSERT OR REPLACE INTO threads
       (user_id, id, subject, location, previous_location, starred, unread, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    userId,
    thread.id,
    thread.subject,
    thread.location,
    thread.previousLocation,
    Number(thread.starred),
    Number(thread.unread),
    thread.updatedAt,
  );
  run(
    "DELETE FROM messages WHERE user_id = ? AND thread_id = ?",
    userId,
    thread.id,
  );
  thread.messages.forEach((message, position) =>
    insertMessage(userId, thread.id, message, position),
  );
}

function insertMessage(
  userId: string,
  threadId: string,
  message: Message,
  position: number,
) {
  run(
    `INSERT INTO messages
       (user_id, thread_id, id, position, from_name, from_email, recipients, body, sent_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    userId,
    threadId,
    message.id,
    position,
    message.from.name,
    message.from.email,
    JSON.stringify(message.to),
    message.body,
    message.sentAt,
  );
}

/** Creates and seeds the user's mailbox the first time they are seen. */
export function ensureMailbox(user: User) {
  if (get("SELECT 1 FROM mailboxes WHERE user_id = ?", user.id)) return;
  const owner = { name: user.name, email: user.email };
  const threads = buildSeedThreads(owner, Date.now());
  transaction(() => {
    run(
      "INSERT INTO mailboxes (user_id, name, email, sequence) VALUES (?, ?, ?, ?)",
      user.id,
      user.name,
      user.email,
      threads.length,
    );
    SEED_LABELS.forEach((label, position) =>
      run(
        "INSERT INTO labels (user_id, id, name, position) VALUES (?, ?, ?, ?)",
        user.id,
        label.id,
        label.name,
        position,
      ),
    );
    for (const thread of threads) {
      insertThread(user.id, thread);
      for (const labelId of thread.labelIds) {
        run(
          "INSERT INTO thread_labels (user_id, thread_id, label_id) VALUES (?, ?, ?)",
          user.id,
          thread.id,
          labelId,
        );
      }
    }
  });
}

function owner(userId: string): Person {
  const row = get("SELECT name, email FROM mailboxes WHERE user_id = ?", userId);
  if (!row) throw new Error("Mailbox not found. Sign in again.");
  return { name: String(row.name), email: String(row.email) };
}

/** How many conversations this mailbox has ever created. */
export function mailboxSequence(userId: string) {
  return Number(
    get("SELECT sequence FROM mailboxes WHERE user_id = ?", userId)?.sequence,
  );
}

// ---------------------------------------------------------------- queries --

/** SQL condition (on alias `t`) for "this conversation shows in this folder". */
function folderCondition(folder: Folder, ownerEmail: string) {
  switch (folder) {
    case "starred":
      return { sql: "t.starred = 1 AND t.location <> 'trash'", params: [] };
    case "all":
      return { sql: "t.location NOT IN ('trash', 'drafts')", params: [] };
    case "sent":
      return {
        sql: `t.location NOT IN ('trash', 'drafts') AND EXISTS (
                SELECT 1 FROM messages m
                WHERE m.user_id = t.user_id AND m.thread_id = t.id AND m.from_email = ?)`,
        params: [ownerEmail],
      };
    default:
      return { sql: "t.location = ?", params: [folder] };
  }
}

function readMessages(userId: string, threadIds: string[]) {
  const byThread = new Map<string, Message[]>();
  if (threadIds.length === 0) return byThread;
  const rows = all(
    `SELECT * FROM messages
     WHERE user_id = ? AND thread_id IN (${marks(threadIds)})
     ORDER BY thread_id, position`,
    userId,
    ...threadIds,
  );
  for (const row of rows) {
    const list = byThread.get(String(row.thread_id)) ?? [];
    list.push({
      id: String(row.id),
      from: { name: String(row.from_name), email: String(row.from_email) },
      to: JSON.parse(String(row.recipients)),
      body: String(row.body),
      sentAt: String(row.sent_at),
    });
    byThread.set(String(row.thread_id), list);
  }
  return byThread;
}

function readLabelIds(userId: string, threadIds: string[]) {
  const byThread = new Map<string, string[]>();
  if (threadIds.length === 0) return byThread;
  const rows = all(
    `SELECT tl.thread_id, tl.label_id
     FROM thread_labels tl
     JOIN labels l ON l.user_id = tl.user_id AND l.id = tl.label_id
     WHERE tl.user_id = ? AND tl.thread_id IN (${marks(threadIds)})
     ORDER BY l.position`,
    userId,
    ...threadIds,
  );
  for (const row of rows) {
    const list = byThread.get(String(row.thread_id)) ?? [];
    list.push(String(row.label_id));
    byThread.set(String(row.thread_id), list);
  }
  return byThread;
}

function toThreads(userId: string, rows: Row[]): Thread[] {
  const ids = rows.map((row) => String(row.id));
  const messages = readMessages(userId, ids);
  const labels = readLabelIds(userId, ids);
  return rows.map((row) => ({
    id: String(row.id),
    subject: String(row.subject),
    location: row.location as Location,
    previousLocation: row.previous_location as Location | null,
    starred: row.starred === 1,
    unread: row.unread === 1,
    labelIds: labels.get(String(row.id)) ?? [],
    messages: messages.get(String(row.id)) ?? [],
    updatedAt: String(row.updated_at),
  }));
}

function summarize(me: Person, thread: Thread): ThreadSummary {
  const last = thread.messages[thread.messages.length - 1];
  const names = new Set(
    thread.messages.map((message) =>
      message.from.email === me.email ? "Me" : message.from.name,
    ),
  );
  return {
    id: thread.id,
    subject: thread.subject || "(no subject)",
    participants: [...names].join(", "),
    snippet: (last?.body ?? "").replace(/\s+/g, " ").slice(0, 140),
    updatedAt: thread.updatedAt,
    starred: thread.starred,
    unread: thread.unread,
    labelIds: thread.labelIds,
    messageCount: thread.messages.length,
  };
}

export type ThreadQuery = {
  folder: Folder;
  q?: string;
  label?: string;
  unread?: boolean;
  page?: number;
};

export type ThreadPage = {
  items: ThreadSummary[];
  total: number;
  page: number;
  pageCount: number;
};

export async function queryThreads(
  userId: string,
  { folder, q, label, unread, page = 1 }: ThreadQuery,
): Promise<ThreadPage> {
  await wait(450);
  const me = owner(userId);
  const inFolder = folderCondition(folder, me.email);
  const conditions = ["t.user_id = ?", inFolder.sql];
  const params: SQLInputValue[] = [userId, ...inFolder.params];

  if (label) {
    conditions.push(`EXISTS (
      SELECT 1 FROM thread_labels tl
      WHERE tl.user_id = t.user_id AND tl.thread_id = t.id AND tl.label_id = ?)`);
    params.push(label);
  }
  if (unread) conditions.push("t.unread = 1");
  const needle = q?.trim().toLowerCase();
  if (needle) {
    // instr() instead of LIKE, so "%" and "_" in a search are literal.
    conditions.push(`(instr(lower(t.subject), ?) > 0 OR EXISTS (
      SELECT 1 FROM messages m
      WHERE m.user_id = t.user_id AND m.thread_id = t.id
        AND (instr(lower(m.body), ?) > 0 OR instr(lower(m.from_name), ?) > 0)))`);
    params.push(needle, needle, needle);
  }
  const where = conditions.join(" AND ");

  const total = Number(
    get(`SELECT count(*) AS total FROM threads t WHERE ${where}`, ...params)
      ?.total ?? 0,
  );
  const pageCount = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const current = Math.min(Math.max(1, page), pageCount);
  const rows = all(
    `SELECT t.* FROM threads t WHERE ${where}
     ORDER BY t.updated_at DESC, t.id LIMIT ? OFFSET ?`,
    ...params,
    PAGE_SIZE,
    (current - 1) * PAGE_SIZE,
  );
  return {
    items: toThreads(userId, rows).map((thread) => summarize(me, thread)),
    total,
    page: current,
    pageCount,
  };
}

export async function findThread(userId: string, threadId: string) {
  await wait(300);
  const rows = all(
    "SELECT * FROM threads WHERE user_id = ? AND id = ?",
    userId,
    threadId,
  );
  return toThreads(userId, rows)[0] ?? null;
}

/** Other conversations with the people in this one. Deliberately slow. */
export async function queryRelatedThreads(userId: string, threadId: string) {
  await wait(900);
  const me = owner(userId);
  const rows = all(
    `SELECT DISTINCT t.* FROM threads t
     JOIN messages m ON m.user_id = t.user_id AND m.thread_id = t.id
     WHERE t.user_id = ?1 AND t.id <> ?2
       AND t.location NOT IN ('trash', 'drafts')
       AND m.from_email IN (
         SELECT from_email FROM messages
         WHERE user_id = ?1 AND thread_id = ?2 AND from_email <> ?3)
     ORDER BY t.updated_at DESC LIMIT 4`,
    userId,
    threadId,
    me.email,
  );
  return toThreads(userId, rows).map((thread) => summarize(me, thread));
}

export async function countFolders(userId: string): Promise<FolderCounts> {
  await wait(350);
  const row = get(
    `SELECT
       count(*) FILTER (WHERE location = 'inbox' AND unread = 1) AS inbox,
       count(*) FILTER (WHERE starred = 1 AND location <> 'trash') AS starred,
       count(*) FILTER (WHERE location = 'drafts') AS drafts,
       count(*) FILTER (WHERE location = 'trash') AS trash
     FROM threads WHERE user_id = ?`,
    userId,
  );
  return {
    inbox: Number(row?.inbox ?? 0),
    starred: Number(row?.starred ?? 0),
    sent: 0,
    drafts: Number(row?.drafts ?? 0),
    archive: 0,
    trash: Number(row?.trash ?? 0),
    all: 0,
  };
}

export async function findLabels(userId: string): Promise<Label[]> {
  await wait(200);
  return all(
    "SELECT id, name FROM labels WHERE user_id = ? ORDER BY position",
    userId,
  ).map((row) => ({ id: String(row.id), name: String(row.name) }));
}

// -------------------------------------------------------------- mutations --

/** Runs an UPDATE/DELETE over `ids` and returns the ids it really changed. */
function change(
  userId: string,
  ids: string[],
  statement: string,
  ...params: SQLInputValue[]
) {
  if (ids.length === 0) return [];
  return all(
    `${statement} AND user_id = ? AND id IN (${marks(ids)}) RETURNING id`,
    ...params,
    userId,
    ...ids,
  ).map((row) => String(row.id));
}

export async function moveThreads(userId: string, ids: string[], to: Location) {
  await wait(150);
  return change(
    userId,
    ids,
    `UPDATE threads SET previous_location = location, location = ?
     WHERE location <> ?`,
    to,
    to,
  );
}

/** Puts conversations back where they were before the last move. */
export async function restoreThreads(userId: string, ids: string[]) {
  await wait(150);
  return change(
    userId,
    ids,
    `UPDATE threads
     SET location = coalesce(previous_location, 'inbox'), previous_location = NULL
     WHERE 1 = 1`,
  );
}

/** Permanent: only conversations already in Trash can be deleted. */
export async function deleteThreads(userId: string, ids: string[]) {
  await wait(150);
  return change(userId, ids, "DELETE FROM threads WHERE location = 'trash'");
}

export async function setUnread(userId: string, ids: string[], unread: boolean) {
  await wait(100);
  return change(
    userId,
    ids,
    "UPDATE threads SET unread = ? WHERE 1 = 1",
    Number(unread),
  );
}

export async function setStarred(
  userId: string,
  threadId: string,
  starred: boolean,
) {
  await wait(250);
  return change(
    userId,
    [threadId],
    "UPDATE threads SET starred = ? WHERE 1 = 1",
    Number(starred),
  );
}

export async function setThreadLabels(
  userId: string,
  threadId: string,
  labelIds: string[],
) {
  await wait(150);
  transaction(() => {
    run(
      "DELETE FROM thread_labels WHERE user_id = ? AND thread_id = ?",
      userId,
      threadId,
    );
    for (const labelId of new Set(labelIds)) {
      // The SELECT only yields a row when both thread and label exist.
      run(
        `INSERT INTO thread_labels (user_id, thread_id, label_id)
         SELECT t.user_id, t.id, l.id FROM threads t
         JOIN labels l ON l.user_id = t.user_id
         WHERE t.user_id = ? AND t.id = ? AND l.id = ?`,
        userId,
        threadId,
        labelId,
      );
    }
  });
}

export async function addReply(userId: string, threadId: string, body: string) {
  await wait(300);
  const me = owner(userId);
  const [thread] = toThreads(
    userId,
    all("SELECT * FROM threads WHERE user_id = ? AND id = ?", userId, threadId),
  );
  if (!thread) return null;

  const recipients = new Map<string, Person>();
  for (const message of thread.messages) {
    for (const person of [message.from, ...message.to]) {
      if (person.email !== me.email) recipients.set(person.email, person);
    }
  }
  const sentAt = new Date().toISOString();
  transaction(() => {
    insertMessage(
      userId,
      threadId,
      {
        id: `${threadId}-m${thread.messages.length + 1}`,
        from: me,
        to: [...recipients.values()],
        body,
        sentAt,
      },
      thread.messages.length,
    );
    run(
      "UPDATE threads SET updated_at = ? WHERE user_id = ? AND id = ?",
      sentAt,
      userId,
      threadId,
    );
  });
  return threadId;
}

export type Draft = { to: string; subject: string; body: string };

function recipientsFrom(to: string): Person[] {
  return to
    .split(",")
    .map((email) => email.trim())
    .filter(Boolean)
    .map((email) => ({ name: email.split("@")[0], email }));
}

/** Creates a conversation, or updates the draft it was started from. */
export async function saveThread(
  userId: string,
  draft: Draft,
  location: "sent" | "drafts",
  draftId?: string,
) {
  await wait(350);
  const me = owner(userId);
  return transaction(() => {
    const existing = draftId
      ? get(
          "SELECT id, starred FROM threads WHERE user_id = ? AND id = ? AND location = 'drafts'",
          userId,
          draftId,
        )
      : undefined;
    const id = existing
      ? String(existing.id)
      : `t${
          get(
            "UPDATE mailboxes SET sequence = sequence + 1 WHERE user_id = ? RETURNING sequence",
            userId,
          )?.sequence
        }`;
    const sentAt = new Date().toISOString();
    if (existing) {
      // Keep the row (and its labels); only its content and place change.
      run(
        "UPDATE threads SET subject = ?, location = ?, updated_at = ? WHERE user_id = ? AND id = ?",
        draft.subject,
        location,
        sentAt,
        userId,
        id,
      );
      run("DELETE FROM messages WHERE user_id = ? AND thread_id = ?", userId, id);
    } else {
      run(
        `INSERT INTO threads (user_id, id, subject, location, updated_at)
         VALUES (?, ?, ?, ?, ?)`,
        userId,
        id,
        draft.subject,
        location,
        sentAt,
      );
    }
    insertMessage(
      userId,
      id,
      {
        id: `${id}-m1`,
        from: me,
        to: recipientsFrom(draft.to),
        body: draft.body,
        sentAt,
      },
      0,
    );
    return id;
  });
}

export async function addLabel(userId: string, name: string) {
  await wait(200);
  const id = name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
  if (!id) return null;
  const result = run(
    `INSERT OR IGNORE INTO labels (user_id, id, name, position)
     VALUES (?1, ?2, ?3,
       (SELECT coalesce(max(position), -1) + 1 FROM labels WHERE user_id = ?1))`,
    userId,
    id,
    name,
  );
  return result.changes === 1 ? { id, name } : null;
}

export async function removeLabel(userId: string, labelId: string) {
  await wait(200);
  // thread_labels rows go with it (ON DELETE CASCADE).
  run("DELETE FROM labels WHERE user_id = ? AND id = ?", userId, labelId);
}
