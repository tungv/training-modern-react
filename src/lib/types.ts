/** Shared types and constants. Safe to import from Server and Client Components. */

export const SESSION_COOKIE = "pigeon_session";
export const PREFS_COOKIE = "pigeon_prefs";
export const FLASH_COOKIE = "pigeon_flash";

export const PAGE_SIZE = 20;

export const FOLDERS = [
  "inbox",
  "starred",
  "sent",
  "drafts",
  "archive",
  "trash",
  "all",
] as const;
export type Folder = (typeof FOLDERS)[number];

export const FOLDER_TITLES: Record<Folder, string> = {
  inbox: "Inbox",
  starred: "Starred",
  sent: "Sent",
  drafts: "Drafts",
  archive: "Archive",
  trash: "Trash",
  all: "All mail",
};

export function isFolder(value: string): value is Folder {
  return (FOLDERS as readonly string[]).includes(value);
}

/** Where a conversation physically lives. Folders like "starred" are views. */
export type Location = "inbox" | "sent" | "drafts" | "archive" | "trash";

export type Person = { name: string; email: string };

export type User = Person & { id: string };

export type Message = {
  id: string;
  from: Person;
  to: Person[];
  body: string;
  sentAt: string;
};

export type Thread = {
  id: string;
  subject: string;
  location: Location;
  previousLocation: Location | null;
  starred: boolean;
  unread: boolean;
  labelIds: string[];
  messages: Message[];
  updatedAt: string;
};

export type ThreadSummary = {
  id: string;
  subject: string;
  participants: string;
  snippet: string;
  updatedAt: string;
  starred: boolean;
  unread: boolean;
  labelIds: string[];
  messageCount: number;
};

export type Label = { id: string; name: string };

export type FolderCounts = Record<Folder, number>;

export const THEMES = ["system", "light", "dark"] as const;
export type Theme = (typeof THEMES)[number];
export const DENSITIES = ["comfortable", "compact"] as const;
export type Density = (typeof DENSITIES)[number];
export type Preferences = { theme: Theme; density: Density };
export const DEFAULT_PREFERENCES: Preferences = {
  theme: "system",
  density: "comfortable",
};

export function parsePreferences(raw: string | undefined): Preferences {
  const [theme, density] = (raw ?? "").split(".");
  return {
    theme: (THEMES as readonly string[]).includes(theme)
      ? (theme as Theme)
      : DEFAULT_PREFERENCES.theme,
    density: (DENSITIES as readonly string[]).includes(density)
      ? (density as Density)
      : DEFAULT_PREFERENCES.density,
  };
}

/** The value every form-backed Server Action returns to `useActionState`. */
export type ActionState = {
  status: "idle" | "success" | "error";
  message?: string;
  fieldErrors?: Record<string, string>;
  values?: Record<string, string>;
  /** Conversations a "success" moved, so the UI can offer Undo. */
  undoIds?: string[];
  /** Changes on every submission so effects can react to repeated results. */
  nonce?: number;
};

export const IDLE: ActionState = { status: "idle" };
