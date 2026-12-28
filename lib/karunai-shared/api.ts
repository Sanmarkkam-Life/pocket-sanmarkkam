// KarunAI runs on sanmarkkamlife.org (14 KarunAI, WPCode snippet 4362). The app only sends the
// conversation; the instructions, the books search, the model, the limits and the API key stay on the website.
export const KARUNAI_URL = "https://sanmarkkamlife.org/wp-admin/admin-ajax.php?action=karunai_chat";
export const REPORT_URL = "https://sanmarkkamlife.org/wp-admin/admin-ajax.php?action=karunai_report";
export const PRIVACY_URL = "https://sanmarkkamlife.org/privacy/";
export const SUPPORT_URL = "https://sanmarkkamlife.org/pocket-sanmarkkam/";
export const DAILY_LIMIT = 10; // same as the website page: questions per day on one device

export type Msg = { role: "user" | "assistant"; content: string; sources?: string[] };

const CHAT_KEY = "karunai_app_chat_v1";
const COUNT_KEY = "karunai_app_count_v1";
const DEVICE_KEY = "karunai_app_device_v1";
const CONSENT_KEY = "karunai_app_consent_v1";
const today = () => new Date().toISOString().slice(0, 10);

/** ?demo=1 once on a device allows 500 questions a day there (live demos), like the website page. */
export function dailyLimit(): number {
  try {
    if (/[?&]demo=1/.test(location.search)) localStorage.setItem("karunai_app_demo", "1");
    if (/[?&]demo=0/.test(location.search)) localStorage.removeItem("karunai_app_demo");
    return localStorage.getItem("karunai_app_demo") ? 500 : DAILY_LIMIT;
  } catch {
    return DAILY_LIMIT;
  }
}

export function loadChat(): Msg[] {
  try {
    const v = JSON.parse(localStorage.getItem(CHAT_KEY) || "[]");
    return Array.isArray(v) ? v : [];
  } catch {
    return [];
  }
}
export function saveChat(m: Msg[]) {
  try {
    localStorage.setItem(CHAT_KEY, JSON.stringify(m.slice(-40)));
  } catch {}
}

export function usedToday(): number {
  try {
    const v = JSON.parse(localStorage.getItem(COUNT_KEY) || "{}");
    return v.day === today() ? Number(v.n) || 0 : 0;
  } catch {
    return 0;
  }
}
function countOne() {
  try {
    localStorage.setItem(COUNT_KEY, JSON.stringify({ day: today(), n: usedToday() + 1 }));
  } catch {}
}

/** A random id made once on this device. It is not tied to the person; the server keeps only a hash (used to block abuse). */
export function deviceId(): string {
  try {
    let id = localStorage.getItem(DEVICE_KEY);
    if (!id) {
      id = typeof crypto !== "undefined" && "randomUUID" in crypto ? crypto.randomUUID() : Math.random().toString(36).slice(2) + Date.now().toString(36);
      localStorage.setItem(DEVICE_KEY, id);
    }
    return id;
  } catch {
    return "";
  }
}

export function hasConsent(): boolean {
  try {
    return localStorage.getItem(CONSENT_KEY) === "1";
  } catch {
    return false;
  }
}
export function giveConsent() {
  try {
    localStorage.setItem(CONSENT_KEY, "1");
  } catch {}
}

export type ReportReason = "harmful" | "wrong" | "misquote" | "offensive" | "other";

/** Report one answer to the team (stored on Settings → KarunAI and emailed). */
export async function report(r: { reason: ReportReason; note: string; question: string; answer: string; app: string }): Promise<{ ok: boolean; text: string }> {
  try {
    const res = await fetch(REPORT_URL, { method: "POST", headers: { "Content-Type": "text/plain;charset=UTF-8" }, body: JSON.stringify({ ...r, device: deviceId() }) });
    const data = await res.json();
    return { ok: res.ok, text: (data?.content ?? []).map((c: { text?: string }) => c.text ?? "").join("").trim() };
  } catch {
    return { ok: false, text: "" };
  }
}

/** Ask KarunAI. text/plain keeps it a "simple" request (no preflight); the server reads the JSON body anyway. */
export async function ask(history: Msg[], errors: { resting: string; offline: string }): Promise<{ text: string; sources: string[]; ok: boolean }> {
  const messages = history.filter((m) => m.content.trim()).slice(-10).map(({ role, content }) => ({ role, content }));
  try {
    const r = await fetch(KARUNAI_URL, { method: "POST", headers: { "Content-Type": "text/plain;charset=UTF-8" }, body: JSON.stringify({ messages, device: deviceId() }) });
    const data = await r.json();
    const text = (data?.content ?? []).map((c: { text?: string }) => c.text ?? "").join("").trim();
    if (r.ok) countOne();
    return { text: text || errors.resting, sources: r.ok ? data?.sources ?? [] : [], ok: r.ok };
  } catch {
    return { text: errors.offline, sources: [], ok: false };
  }
}

/** Very small markdown: paragraphs, **bold**, *italic*, and "- " lists. Text is escaped first. */
export function renderAnswer(md: string): string {
  const esc = md.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  const inline = (s: string) =>
    s
      .replace(/\*\*(.+?)\*\*/g, "<b>$1</b>")
      .replace(/(^|[^*])\*(?!\s)(.+?)\*/g, "$1<i>$2</i>")
      .replace(/^#{1,4}\s*(.+)$/, "<b>$1</b>");
  return esc
    .split(/\n{2,}/)
    .map((block) => {
      const lines = block.split("\n");
      if (lines.every((l) => /^\s*([-*•]|\d+\.)\s+/.test(l))) {
        return `<ul>${lines.map((l) => `<li>${inline(l.replace(/^\s*([-*•]|\d+\.)\s+/, ""))}</li>`).join("")}</ul>`;
      }
      return `<p>${lines.map(inline).join("<br>")}</p>`;
    })
    .join("");
}
