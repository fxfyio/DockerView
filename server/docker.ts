import http from "node:http";
import type { Service, ServicePort, ServiceStatus, HostInfo } from "../shared/types.ts";
import { loadOverrides, type OverrideEntry } from "./overrides.ts";

const SOCKET_PATH = process.env.DOCKER_SOCKET ?? "/var/run/docker.sock";
const OVERRIDES_FILE = process.env.OVERRIDES_FILE ?? "/data/overrides.json";

interface DockerContainer {
  Id: string;
  Names: string[];
  Image: string;
  ImageID: string;
  Created: number;
  State: string;
  Status: string;
  Labels: Record<string, string>;
  Ports: Array<{
    IP?: string;
    PrivatePort: number;
    PublicPort?: number;
    Type: "tcp" | "udp";
  }>;
  NetworkSettings?: {
    Networks?: Record<string, unknown>;
  };
}

interface DockerInspect {
  Id: string;
  Created: string;
  State: {
    Status: string;
    StartedAt: string;
    Health?: { Status: "healthy" | "unhealthy" | "starting" | "none" };
  };
}

interface DockerInfo {
  Name: string;
  OperatingSystem: string;
  Architecture: string;
  ServerVersion: string;
  KernelVersion: string;
  MemTotal: number;
  NCPU: number;
  Containers: number;
  ContainersRunning: number;
  ContainersStopped: number;
  Images: number;
}

function dockerRequest<T>(path: string): Promise<T> {
  return new Promise((resolve, reject) => {
    const req = http.request(
      { socketPath: SOCKET_PATH, path, method: "GET", timeout: 4000 },
      (res) => {
        const chunks: Buffer[] = [];
        res.on("data", (c) => chunks.push(c));
        res.on("end", () => {
          const body = Buffer.concat(chunks).toString("utf8");
          if (res.statusCode && res.statusCode >= 400) {
            reject(new Error(`docker ${res.statusCode}: ${body.slice(0, 200)}`));
            return;
          }
          try {
            resolve(JSON.parse(body));
          } catch (e) {
            reject(e as Error);
          }
        });
      },
    );
    req.on("error", reject);
    req.on("timeout", () => {
      req.destroy(new Error("docker socket timeout"));
    });
    req.end();
  });
}

export function isDockerReachable(): Promise<boolean> {
  return new Promise((resolve) => {
    const req = http.request(
      { socketPath: SOCKET_PATH, path: "/_ping", method: "GET", timeout: 2000 },
      (res) => {
        res.resume();
        resolve(res.statusCode === 200);
      },
    );
    req.on("error", () => resolve(false));
    req.on("timeout", () => {
      req.destroy();
      resolve(false);
    });
    req.end();
  });
}

function statusFromState(state: string, health: string): ServiceStatus {
  if (health === "unhealthy") return "unhealthy";
  switch (state) {
    case "running":
      return "running";
    case "paused":
      return "paused";
    case "restarting":
      return "restarting";
    case "exited":
    case "dead":
    case "removing":
      return "stopped";
    case "created":
      return "created";
    default:
      return "stopped";
  }
}

function splitImage(image: string): { name: string; tag: string } {
  const lastColon = image.lastIndexOf(":");
  const lastSlash = image.lastIndexOf("/");
  if (lastColon > lastSlash && lastColon !== -1) {
    return { name: image.slice(0, lastColon), tag: image.slice(lastColon + 1) };
  }
  return { name: image, tag: "latest" };
}

function pickPrimaryPort(ports: ServicePort[], labels: Record<string, string>, override?: OverrideEntry): number | null {
  const labelPort = labels["dockerview.port"];
  if (labelPort) {
    const n = parseInt(labelPort, 10);
    if (!Number.isNaN(n)) return n;
  }
  if (override?.port) return override.port;
  // Prefer a published TCP port; common web ports first, otherwise the first published.
  const published = ports.filter((p) => p.host !== null && p.protocol === "tcp");
  if (published.length === 0) return null;
  const preferred = published.find((p) => [80, 443, 3000, 8080, 8000, 8096, 8443, 5000, 7000].includes(p.host!));
  return (preferred ?? published[0]).host;
}

function formatUptime(startedIso: string): string | null {
  if (!startedIso || startedIso === "0001-01-01T00:00:00Z") return null;
  const ms = Date.now() - new Date(startedIso).getTime();
  if (Number.isNaN(ms) || ms < 0) return null;
  const sec = Math.floor(ms / 1000);
  const days = Math.floor(sec / 86400);
  const hours = Math.floor((sec % 86400) / 3600);
  const mins = Math.floor((sec % 3600) / 60);
  if (days > 0) return `${days}d ${hours}h`;
  if (hours > 0) return `${hours}h ${mins}m`;
  return `${mins}m`;
}

function inferGroup(name: string, labels: Record<string, string>, override?: OverrideEntry): string | null {
  if (labels["dockerview.group"]) return labels["dockerview.group"];
  if (override?.group) return override.group;
  if (labels["com.docker.compose.project"]) return labels["com.docker.compose.project"];
  // crude infer: take prefix before first dash
  const dash = name.indexOf("-");
  if (dash > 1 && dash < name.length - 1) return name.slice(0, dash);
  return null;
}

// Only return an absolute URL when the user has explicitly set one
// (via label or overrides). For the common case, return null and let
// the client build the URL from window.location.hostname + port —
// that way DockerView "just works" regardless of how it's reached.
function inferUrl(
  labels: Record<string, string>,
  override?: OverrideEntry,
): string | null {
  if (labels["dockerview.url"]) return labels["dockerview.url"];
  if (override?.url) return override.url;
  return null;
}

export async function listServices(): Promise<Service[]> {
  const containers = await dockerRequest<DockerContainer[]>(
    "/containers/json?all=true",
  );
  const overrides = loadOverrides(OVERRIDES_FILE);

  const services = await Promise.all(
    containers.map(async (c): Promise<Service> => {
      const inspect = await dockerRequest<DockerInspect>(`/containers/${c.Id}/json`).catch(
        () => null,
      );
      const rawName = (c.Names[0] ?? c.Id).replace(/^\//, "");
      const labels = c.Labels ?? {};
      const override = overrides[rawName];

      const isHidden =
        labels["dockerview.hidden"] === "true" || override?.hidden === true;

      const { name: imageName, tag: imageTag } = splitImage(c.Image);
      const ports: ServicePort[] = (c.Ports ?? []).map((p) => ({
        host: p.PublicPort ?? null,
        container: p.PrivatePort,
        protocol: p.Type,
      }));
      const dedupedPorts = Array.from(
        new Map(ports.map((p) => [`${p.host}:${p.container}/${p.protocol}`, p])).values(),
      );
      const primaryPort = pickPrimaryPort(dedupedPorts, labels, override);
      const health = inspect?.State?.Health?.Status ?? "none";
      const status = statusFromState(c.State, health);
      const startedAt = inspect?.State?.StartedAt ?? null;

      return {
        id: c.Id.slice(0, 12),
        name: labels["dockerview.name"] ?? override?.name ?? rawName,
        image: imageName,
        imageTag,
        status,
        state: c.State,
        createdAt: c.Created * 1000,
        startedAt: startedAt ? new Date(startedAt).getTime() : null,
        uptime: status === "running" && startedAt ? formatUptime(startedAt) : null,
        ports: dedupedPorts,
        primaryPort,
        url: inferUrl(labels, override),
        group: inferGroup(rawName, labels, override),
        description: labels["dockerview.description"] ?? override?.description ?? null,
        icon: labels["dockerview.icon"] ?? override?.icon ?? null,
        networks: Object.keys(c.NetworkSettings?.Networks ?? {}),
        labels,
        health,
        hidden: isHidden,
      };
    }),
  );

  return services.sort((a, b) => {
    if (a.status === "running" && b.status !== "running") return -1;
    if (a.status !== "running" && b.status === "running") return 1;
    return a.name.localeCompare(b.name);
  });
}

export async function getHostInfo(): Promise<HostInfo> {
  const info = await dockerRequest<DockerInfo>("/info");
  return {
    name: info.Name,
    os: info.OperatingSystem,
    arch: info.Architecture,
    dockerVersion: info.ServerVersion,
    kernelVersion: info.KernelVersion,
    totalMemoryBytes: info.MemTotal,
    ncpu: info.NCPU,
    containers: info.Containers,
    containersRunning: info.ContainersRunning,
    containersStopped: info.ContainersStopped,
    images: info.Images,
  };
}
