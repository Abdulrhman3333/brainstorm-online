const UID_KEY = "bs_uid";
const NAME_KEY = "bs_name";
const ADMIN_KEYS = "bs_admin_keys";

function safeLocal(): Storage | null {
  if (typeof window === "undefined") return null;
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

export function getUserId(): string {
  const ls = safeLocal();
  if (!ls) return "server";
  let id = ls.getItem(UID_KEY);
  if (!id) {
    id =
      typeof crypto !== "undefined" && "randomUUID" in crypto
        ? crypto.randomUUID()
        : `u-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
    ls.setItem(UID_KEY, id);
  }
  return id;
}

export function getNickname(): string | null {
  const ls = safeLocal();
  return ls ? ls.getItem(NAME_KEY) : null;
}

export function setNickname(name: string): void {
  const ls = safeLocal();
  if (ls) ls.setItem(NAME_KEY, name.trim().slice(0, 30));
}

function readAdminMap(): Record<string, string> {
  const ls = safeLocal();
  if (!ls) return {};
  try {
    return JSON.parse(ls.getItem(ADMIN_KEYS) ?? "{}") as Record<string, string>;
  } catch {
    return {};
  }
}

export function getAdminKey(code: string): string | null {
  return readAdminMap()[code] ?? null;
}

export function setAdminKey(code: string, key: string): void {
  const ls = safeLocal();
  if (!ls) return;
  const map = readAdminMap();
  map[code] = key;
  ls.setItem(ADMIN_KEYS, JSON.stringify(map));
}
