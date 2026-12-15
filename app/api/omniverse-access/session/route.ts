import { NextResponse } from "next/server";
import crypto from "crypto";

const SECRET = process.env.OMNIVERSE_ACCESS_SECRET || "iea-dev-omniverse-access-secret-v1";
function sign(payload: string) { return crypto.createHmac("sha256", SECRET).update(payload).digest("hex"); }

export async function POST(req: Request) {
  try {
    const body = await req.json().catch(() => ({}));
    const explorerId = String(body?.explorerId ?? "").trim();
    const username = String(body?.username ?? "").trim().toLowerCase();
    if (!explorerId || !username) return NextResponse.json({ ok: false, error: "Missing explorer identity." }, { status: 400 });
    const session = { sid: crypto.randomBytes(8).toString("hex"), explorerId, username, attempts: 0, locked: false, iat: Date.now() };
    const payload = JSON.stringify(session);
    const token = Buffer.from(payload).toString("base64url") + "." + sign(payload);
    return NextResponse.json({ ok: true, token, session });
  } catch {
    return NextResponse.json({ ok: false, error: "Unable to create session." }, { status: 500 });
  }
}
