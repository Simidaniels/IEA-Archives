import { NextResponse } from "next/server";
import crypto from "crypto";

const SECRET = process.env.OMNIVERSE_ACCESS_SECRET || "iea-dev-omniverse-access-secret-v1";

function randomCode() {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const seg = (n: number) => Array.from({ length: n }, () => alphabet[crypto.randomInt(0, alphabet.length)]).join("");
  return `IEA-${seg(4)}-${seg(4)}-${seg(4)}`;
}

function sign(payload: string) {
  return crypto.createHmac("sha256", SECRET).update(payload).digest("hex");
}

export async function POST(req: Request) {
  try {
    const body = await req.json().catch(() => ({}));
    const explorerId = String(body?.explorerId ?? "").trim();
    const username = String(body?.username ?? "").trim().toLowerCase();
    if (!explorerId || !username) {
      return NextResponse.json({ ok: false, error: "Missing explorer identity." }, { status: 400 });
    }
    const keyId = "OAK-" + crypto.randomBytes(4).toString("hex").toUpperCase();
    const code = randomCode();
    const issuedAt = new Date().toISOString();
    const payload = `${explorerId}|${username}|${keyId}|${code}|${issuedAt}`;
    const signature = sign(payload);
    return NextResponse.json({ ok: true, key: { keyId, code, signature, issuedAt, source: "alien-contact-mercury", explorerId, username } });
  } catch {
    return NextResponse.json({ ok: false, error: "Unable to issue access key." }, { status: 500 });
  }
}
