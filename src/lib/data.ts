import "server-only";
import { cache } from "react";
import { cacheLife, cacheTag, io } from "next/cache";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import {
  countFolders,
  ensureMailbox,
  findLabels,
  findThread,
  mailboxSequence,
  queryRelatedThreads,
  queryThreads,
  type ThreadQuery,
} from "./db";
import { readSession } from "./session";
import { PREFS_COOKIE, parsePreferences, type User } from "./types";

/**
 * The Data Access Layer: the only module Server Components read data through.
 *
 * Every exported reader resolves the signed-in user itself, so a component can
 * never ask for somebody else's mail by passing a different id.
 */

async function readUser(): Promise<User> {
  "use cache: private";
  const user = await readSession();
  if (!user) redirect("/login");
  return user;
}

/** For Server Components. Redirects to /login when there is no session. */
export async function getCurrentUser(): Promise<User> {
  const user = await readUser();
  ensureMailbox(user);
  return user;
}

/** For Server Actions: always re-reads the cookie, never a cached result. */
export async function requireUser(): Promise<User> {
  const user = await readSession();
  if (!user) redirect("/login");
  ensureMailbox(user);
  return user;
}

// Cache tags. Mutations call `updateTag` with the same strings (see actions).
export const countsTag = (userId: string) => `counts:${userId}`;
export const labelsTag = (userId: string) => `labels:${userId}`;

// Cached readers stay private to this module and are keyed by user id.
async function cachedFolderCounts(userId: string) {
  "use cache";
  cacheTag(countsTag(userId));
  cacheLife("minutes");
  return countFolders(userId);
}

async function cachedLabels(userId: string) {
  "use cache";
  // TODO(lesson 09): this result is cached for hours, and nothing can tell
  // the cache that a label was added or deleted.
  cacheLife("hours");
  return findLabels(userId);
}

// React's cache() de-duplicates within one render: the sidebar asks for the
// counts once per folder, but only the first call does any work.
export const getFolderCounts = cache(async () => {
  const user = await getCurrentUser();
  return cachedFolderCounts(user.id);
});

export const getLabels = cache(async () => {
  const user = await getCurrentUser();
  return cachedLabels(user.id);
});

// Conversation data is never cached: it is read fresh and streamed.
export async function listThreads(query: ThreadQuery) {
  const user = await getCurrentUser();
  return queryThreads(user.id, query);
}

export async function getThread(threadId: string) {
  const user = await getCurrentUser();
  return findThread(user.id, threadId);
}

export async function getRelatedThreads(threadId: string) {
  const user = await getCurrentUser();
  return queryRelatedThreads(user.id, threadId);
}

/** Changes each time a message is sent or a draft is saved. */
export async function getComposeVersion() {
  const user = await getCurrentUser();
  return mailboxSequence(user.id);
}

/**
 * "Now", for relative dates. The clock is request-time data like any other:
 * `await io()` keeps it out of the prerendered static shell.
 */
export async function getRequestTime() {
  await io();
  return Date.now();
}

export async function getPreferences() {
  return parsePreferences((await cookies()).get(PREFS_COOKIE)?.value);
}
