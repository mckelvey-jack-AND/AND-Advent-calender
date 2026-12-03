export const OPENED_COOKIE = "advent_opened";

export type OpenedResult = { user: string | null; prize: string | null };

export function parseOpened(raw: string): Record<number, OpenedResult> {
  try {
    return raw ? JSON.parse(decodeURIComponent(raw)) : {};
  } catch {
    return {};
  }
}
