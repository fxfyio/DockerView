import type { ServicesResponse } from "@shared/types";

export async function fetchServices(): Promise<ServicesResponse> {
  const res = await fetch("/api/services");
  if (!res.ok) throw new Error(`failed to load services: ${res.status}`);
  return (await res.json()) as ServicesResponse;
}
