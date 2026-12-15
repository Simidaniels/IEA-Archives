import { NextResponse } from "next/server";
import crypto from "crypto";

const SECRET = process.env.OMNIVERSE_ACCESS_SECRET || "iea-dev-omniverse-access-secret-v1";
function sign(payload: string) { return crypto.createHmac("sha256", SECRET).update(payload).digest("hex"); }
function safeEqual(a: string, b: string) { const ba = Buffer.from(a); const bb = Buffer.from(b); return ba.length === bb.length && crypto.timingSafeEqual(ba, bb); }

type Session = { sid: string; explorerId: string; username: string; attempts: number; locked: boolean; iat: number };

function readSession(token: string): Session | null {
  try {
    const [raw, sig] = String(token || "").split(".");
    if (!raw || !sig) return null;
    const payload = Buffer.from(raw, "base64url").toString("utf8");
    if (!safeEqual(sig, sign(payload))) return null;
    const s = JSON.parse(payload) as Session;
    if (!s?.sid || !s?.explorerId || typeof s.attempts !== "number") return null;
    return s;
  } catch { return null; }
}
function writeSession(session: Session) {
  const payload = JSON.stringify(session);
  return Buffer.from(payload).toString("base64url") + "." + sign(payload);
}

export async function POST(req: Request) {
  try {
    const body = await req.json().catch(() => ({}));
    const explorerId = String(body?.explorerId ?? "").trim();
    const username = String(body?.username ?? "").trim().toLowerCase();
    const keyId = String(body?.keyId ?? "").trim();
    const code = String(body?.code ?? "").trim().toUpperCase();
    const issuedAt = String(body?.issuedAt ?? "").trim();
    const signature = String(body?.signature ?? "").trim();
    const sessionToken = String(body?.sessionToken ?? "").trim();
    const session = readSession(sessionToken);
    if (!session || session.explorerId !== explorerId || session.username !== username) {
      return NextResponse.json({ ok: false, error: "Invalid session.", reason: "session" }, { status: 401 });
    }
    if (session.locked || session.attempts >= 3) {
      return NextResponse.json({ ok: false, error: "Gateway lockdown.", reason: "locked", attempts: session.attempts, locked: true, sessionToken: writeSession({ ...session, locked: true }) }, { status: 423 });
    }
    if (!explorerId || !username || !keyId || !code || !issuedAt || !signature) {
      const attempts = session.attempts + 1;
      const locked = attempts >= 3;
      const next = { ...session, attempts, locked };
      return NextResponse.json({ ok: false, error: "Missing verification data.", reason: locked ? "locked" : "invalid", attempts, locked, sessionToken: writeSession(next) }, { status: locked ? 423 : 400 });
    }
    const payload = `${explorerId}|${username}|${keyId}|${code}|${issuedAt}`;
    const expected = sign(payload);
    const match = safeEqual(signature, expected);
    if (!match) {
      const attempts = session.attempts + 1;
      const locked = attempts >= 3;
      const next = { ...session, attempts, locked };
      return NextResponse.json({ ok: false, error: "Invalid signature.", reason: locked ? "locked" : "invalid", attempts, locked, sessionToken: writeSession(next) }, { status: locked ? 423 : 401 });
    }
    return NextResponse.json({ ok: true, attempts: session.attempts, locked: false, sessionToken: writeSession({ ...session, locked: false }) });
  } catch {
    return NextResponse.json({ ok: false, error: "Verification failed.", reason: "error" }, { status: 500 });
  }
}
