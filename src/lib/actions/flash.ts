import "server-only";
import { cookies } from "next/headers";
import { FLASH_COOKIE } from "../types";

/**
 * A "flash" message survives exactly one redirect: the action sets a
 * short-lived cookie, and the client shows it as a toast and deletes it
 * (see components/flash-listener.tsx).
 */
export async function setFlash(message: string) {
  (await cookies()).set(FLASH_COOKIE, message, {
    path: "/",
    maxAge: 30,
    sameSite: "lax",
  });
}
