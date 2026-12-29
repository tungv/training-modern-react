"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { FLASH_COOKIE } from "@/lib/types";
import { useToastApi } from "@/state/toasts";

/**
 * Shows the one-time "flash" message a Server Action left in a cookie before
 * redirecting (see lib/actions/flash.ts), then deletes the cookie.
 */
export function FlashListener() {
  const pathname = usePathname();
  const { notify } = useToastApi();

  useEffect(() => {
    const match = document.cookie.match(
      new RegExp(`(?:^|; )${FLASH_COOKIE}=([^;]*)`),
    );
    if (!match) return;
    document.cookie = `${FLASH_COOKIE}=; path=/; max-age=0`;
    notify({ message: decodeURIComponent(match[1]) });
  }, [pathname, notify]);

  return null;
}
