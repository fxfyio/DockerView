export type ServiceStatus = "running" | "stopped" | "paused" | "restarting" | "unhealthy" | "created";

export interface ServicePort {
  host: number | null;
  container: number;
  protocol: "tcp" | "udp";
}

export interface Service {
  id: string;
  name: string;
  image: string;
  imageTag: string;
  status: ServiceStatus;
  state: string;
  createdAt: number;
  startedAt: number | null;
  uptime: string | null;
  ports: ServicePort[];
  primaryPort: number | null;
  url: string | null;
  group: string | null;
  description: string | null;
  icon: string | null;
  networks: string[];
  labels: Record<string, string>;
  health: "healthy" | "unhealthy" | "starting" | "none";
  hidden?: boolean;
}

export interface HostInfo {
  name: string;
  os: string;
  arch: string;
  dockerVersion: string;
  kernelVersion: string;
  totalMemoryBytes: number;
  ncpu: number;
  containers: number;
  containersRunning: number;
  containersStopped: number;
  images: number;
}

export interface ServicesResponse {
  host: HostInfo;
  services: Service[];
  fetchedAt: number;
  source: "docker" | "mock";
}
