import "server-only";
import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { SITE_URL } from "./site";
import { SESSION_COOKIE, type User } from "./types";

/**
 * Demo-grade sessions: the user is stored in a signed, HTTP-only cookie.
 * There are no passwords. Any name and email signs in and gets its own
 * private demo mailbox, which is what lets tests run in parallel.
 */

const secret = process.env.SESSION_SECRET ?? "pigeon-dev-secret-do-not-deploy";

function sign(payload: string) {
  return createHmac("sha256", secret).update(payload).digest("base64url");
}

export function userIdFor(email: string) {
  return createHash("sha256").update(email).digest("hex").slice(0, 16);
}

export async function readSession(): Promise<User | null> {
  const value = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!value) return null;
  const [payload, signature] = value.split(".");
  if (!payload || !signature) return null;
  const expected = Buffer.from(sign(payload));
  const given = Buffer.from(signature);
  if (expected.length !== given.length || !timingSafeEqual(expected, given)) {
    return null;
  }
  try {
    const user = JSON.parse(Buffer.from(payload, "base64url").toString());
    return typeof user?.id === "string" ? (user as User) : null;
  } catch {
    return null;
  }
}

export async function writeSession(user: User) {
  const payload = Buffer.from(JSON.stringify(user)).toString("base64url");
  (await cookies()).set(SESSION_COOKIE, `${payload}.${sign(payload)}`, {
    httpOnly: true,
    sameSite: "lax",
    // Secure cookies need HTTPS; local `next start` runs on plain HTTP.
    secure: SITE_URL.startsWith("https://"),
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });
}

export async function clearSession() {
  (await cookies()).delete(SESSION_COOKIE);
}
