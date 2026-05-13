import { serve } from "bun";
import { join } from "node:path";
import { existsSync, statSync } from "node:fs";
import { isDockerReachable, listServices, getHostInfo } from "./docker.ts";
import { mockHost, mockServices } from "./mock.ts";
import type { ServicesResponse } from "../shared/types.ts";

const PORT = Number(process.env.PORT ?? 8787);
const USE_MOCK = process.env.DOCKERVIEW_MOCK === "1";
const DIST = join(import.meta.dir, "..", "dist", "web");
const HAS_DIST = existsSync(DIST);

let cached: { data: ServicesResponse; at: number } | null = null;
const CACHE_MS = 1500;

async function buildResponse(): Promise<ServicesResponse> {
  if (cached && Date.now() - cached.at < CACHE_MS) return cached.data;
  let response: ServicesResponse;
  if (USE_MOCK || !(await isDockerReachable())) {
    response = {
      host: mockHost,
      services: mockServices,
      fetchedAt: Date.now(),
      source: "mock",
    };
  } else {
    try {
      const [host, services] = await Promise.all([
        getHostInfo(),
        listServices(),
      ]);
      response = { host, services, fetchedAt: Date.now(), source: "docker" };
    } catch (err) {
      console.error("docker fetch failed, falling back to mock:", err);
      response = {
        host: mockHost,
        services: mockServices,
        fetchedAt: Date.now(),
        source: "mock",
      };
    }
  }
  cached = { data: response, at: Date.now() };
  return response;
}

const MIME: Record<string, string> = {
  ".html": "text/html; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".mjs": "application/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".webp": "image/webp",
  ".ico": "image/x-icon",
  ".woff2": "font/woff2",
  ".json": "application/json",
};

function serveStatic(pathname: string): Response | null {
  if (!HAS_DIST) return null;
  let target = pathname === "/" ? "/index.html" : pathname;
  let filePath = join(DIST, target);
  if (!filePath.startsWith(DIST)) return new Response("nope", { status: 403 });
  if (!existsSync(filePath) || statSync(filePath).isDirectory()) {
    filePath = join(DIST, "index.html");
  }
  const ext = filePath.slice(filePath.lastIndexOf("."));
  const file = Bun.file(filePath);
  return new Response(file, {
    headers: { "content-type": MIME[ext] ?? "application/octet-stream" },
  });
}

serve({
  port: PORT,
  async fetch(req) {
    const url = new URL(req.url);

    if (url.pathname === "/api/services") {
      const data = await buildResponse();
      return Response.json(data, {
        headers: { "cache-control": "no-store" },
      });
    }

    if (url.pathname === "/api/health") {
      return Response.json({ ok: true });
    }

    const file = serveStatic(url.pathname);
    if (file) return file;

    if (process.env.NODE_ENV !== "production") {
      return new Response(
        "DockerView API\n\nDev: open http://localhost:5173 (vite serves the UI).\nProd: run `bun run build` first to generate dist/web.\n",
        { headers: { "content-type": "text/plain; charset=utf-8" } },
      );
    }
    return new Response("not found", { status: 404 });
  },
});

console.log(
  `\n  DOCKERVIEW · listening on :${PORT}` +
    (HAS_DIST ? "  (serving dist/web)" : "  (api only — run vite for ui)") +
    (USE_MOCK ? "  [mock mode]" : "") +
    "\n",
);
