import { createServer, IncomingMessage, ServerResponse } from "node:http";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { cocktailSort } from "./sorter.js";

const PORT = Number(process.env.PORT ?? 3000);
const MAX_BODY_BYTES = 1_000_000;
const MAX_VALUES = 5_000;
const MAX_STEP_VALUES = 200;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

const plans = [
  { id: "studio", name: "Studio", priceUsd: 0, features: ["Live visualizer", "Up to 90 bars", "Step statistics"] },
  { id: "atelier", name: "Atelier", priceUsd: 12, features: ["Everything in Studio", "Compare six sorting algorithms", "Export runs as JSON"] },
  { id: "maison", name: "Maison", priceUsd: 49, features: ["Everything in Atelier", "Team workspaces", "Embeddable player"] },
];

const waitlist = new Map<string, { email: string; plan: string; joinedAt: string }>();

class HttpError extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}

function send(res: ServerResponse, status: number, body: unknown): void {
  const payload = JSON.stringify(body);
  res.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
    "Content-Length": Buffer.byteLength(payload),
    "Cache-Control": "no-store",
    "X-Content-Type-Options": "nosniff",
  });
  res.end(payload);
}

async function readJson(req: IncomingMessage): Promise<unknown> {
  const chunks: Buffer[] = [];
  let size = 0;
  for await (const chunk of req) {
    const buf = chunk as Buffer;
    size += buf.length;
    if (size > MAX_BODY_BYTES) throw new HttpError(413, "Request body is too large.");
    chunks.push(buf);
  }
  try {
    return JSON.parse(Buffer.concat(chunks).toString("utf8"));
  } catch {
    throw new HttpError(400, "Body must be valid JSON.");
  }
}

function isRecord(v: unknown): v is Record<string, unknown> {
  return typeof v === "object" && v !== null && !Array.isArray(v);
}

async function route(req: IncomingMessage, res: ServerResponse): Promise<void> {
  const url = new URL(req.url ?? "/", `http://${req.headers.host ?? "localhost"}`);
  const { pathname } = url;
  const method = req.method ?? "GET";

  if (method === "GET" && (pathname === "/" || pathname === "/index.html")) {
    const html = await readFile(join(process.cwd(), "web", "index.html"));
    res.writeHead(200, { "Content-Type": "text/html; charset=utf-8", "Content-Length": html.length });
    res.end(html);
    return;
  }

  if (method === "GET" && pathname === "/api/health") {
    return send(res, 200, { status: "ok", uptimeSeconds: Math.round(process.uptime()) });
  }

  if (method === "GET" && pathname === "/api/plans") {
    return send(res, 200, { plans });
  }

  if (method === "POST" && pathname === "/api/sort") {
    const body = await readJson(req);
    if (!isRecord(body) || !Array.isArray(body.values)) {
      throw new HttpError(400, "Send an object with a values array.");
    }
    const values: unknown[] = body.values;
    if (values.length > MAX_VALUES) throw new HttpError(422, `Send at most ${MAX_VALUES} values.`);
    if (!values.every((v): v is number => typeof v === "number" && Number.isFinite(v))) {
      throw new HttpError(422, "Every value must be a finite number.");
    }
    const wantSteps = url.searchParams.get("steps") === "1" && values.length <= MAX_STEP_VALUES;
    return send(res, 200, cocktailSort(values as number[], wantSteps));
  }

  if (method === "POST" && pathname === "/api/waitlist") {
    const body = await readJson(req);
    if (!isRecord(body) || typeof body.email !== "string") {
      throw new HttpError(400, "Send an object with an email string.");
    }
    const email = body.email.trim().toLowerCase();
    if (!EMAIL_RE.test(email)) throw new HttpError(422, "Enter a valid email address.");
    const plan = typeof body.plan === "string" && plans.some((p) => p.id === body.plan) ? body.plan : "studio";
    const already = waitlist.has(email);
    if (!already) waitlist.set(email, { email, plan, joinedAt: new Date().toISOString() });
    return send(res, already ? 200 : 201, { joined: !already, position: [...waitlist.keys()].indexOf(email) + 1 });
  }

  throw new HttpError(404, "Route not found.");
}

const server = createServer((req, res) => {
  route(req, res).catch((err: unknown) => {
    if (err instanceof HttpError) return send(res, err.status, { error: err.message });
    console.error(err);
    send(res, 500, { error: "Something went wrong on our side." });
  });
});

server.listen(PORT, () => console.log(`Shaker is running at http://localhost:${PORT}`));
