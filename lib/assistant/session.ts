// Chat sessions without server storage.
//
// A chat's state (recent history, practice question and score, AI-call count) travels as
// an encrypted, authenticated token that the browser keeps in memory only. The server
// decrypts it for each turn and returns the updated token at the end of the answer. The
// browser cannot read it (practice answers stay hidden) or change it, and the token
// expires after ASSISTANT_SESSION_TTL_MINUTES without a message.

import { createCipheriv, createDecipheriv, createHash, randomBytes } from "node:crypto";
import { deflateRawSync, inflateRawSync } from "node:zlib";

export type Prefs = { language: "en" | "hi" | "hinglish"; level: "beginner" | "intermediate" | "advanced" };
export type HistoryItem = { role: "user" | "assistant"; content: string };

export type SessionData = {
  history: HistoryItem[];
  aiCalls: number;
  prefs: Prefs;
  practice: Record<string, unknown> | null;
};

type Envelope = { v: 1; sid: string; exp: number; data: SessionData };

export const MAX_TOKEN_CHARS = 60_000;
const VERSION = "v1";

export function newSessionData(): SessionData {
  return { history: [], aiCalls: 0, prefs: { language: "en", level: "beginner" }, practice: null };
}

export class SessionCodec {
  private key: Buffer;

  constructor(
    secret: string,
    private ttlSeconds: number,
  ) {
    this.key = createHash("sha256").update(`nisha-assistant-session|${secret}`).digest();
  }

  /** A new random session id; it names the chat for Stop requests and nothing else. */
  static newId(): string {
    return randomBytes(16).toString("base64url");
  }

  seal(sid: string, data: SessionData, now = Date.now()): string {
    const envelope: Envelope = { v: 1, sid, exp: Math.floor(now / 1000) + this.ttlSeconds, data };
    const iv = randomBytes(12);
    const cipher = createCipheriv("aes-256-gcm", this.key, iv);
    const body = Buffer.concat([cipher.update(deflateRawSync(Buffer.from(JSON.stringify(envelope), "utf8"))), cipher.final()]);
    return `${VERSION}.${Buffer.concat([iv, cipher.getAuthTag(), body]).toString("base64url")}`;
  }

  /** The session, or null if the token is missing, altered, from another key or expired. */
  open(token: unknown, now = Date.now()): { sid: string; data: SessionData } | null {
    if (typeof token !== "string" || token.length > MAX_TOKEN_CHARS || !token.startsWith(`${VERSION}.`)) return null;
    try {
      const raw = Buffer.from(token.slice(VERSION.length + 1), "base64url");
      if (raw.length < 29) return null;
      const decipher = createDecipheriv("aes-256-gcm", this.key, raw.subarray(0, 12));
      decipher.setAuthTag(raw.subarray(12, 28));
      const plain = Buffer.concat([decipher.update(raw.subarray(28)), decipher.final()]);
      const envelope = JSON.parse(inflateRawSync(plain, { maxOutputLength: 1_000_000 }).toString("utf8")) as Envelope;
      if (envelope.v !== 1 || typeof envelope.sid !== "string" || envelope.exp < Math.floor(now / 1000)) return null;
      return { sid: envelope.sid, data: envelope.data };
    } catch {
      return null;
    }
  }
}
