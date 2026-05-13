import type { Service } from "@shared/types";

// Build the URL to open for a service. If the service has an explicit
// url (set via dockerview.url label or overrides.json), use it. Otherwise
// build one using the host the user is currently on — that way it works
// whether you're hitting DockerView at a LAN IP, a .local mDNS name, or
// a tunneled public domain.
export function serviceUrl(service: Service): string | null {
  if (service.url) return service.url;
  if (!service.primaryPort) return null;
  if (typeof window === "undefined") return null;
  const port = service.primaryPort;
  const host = window.location.hostname;
  // Default to the same scheme the user is using; fall back based on
  // common HTTPS ports.
  const scheme =
    port === 443 || port === 8443
      ? "https"
      : window.location.protocol === "https:"
      ? "https"
      : "http";
  return `${scheme}://${host}:${port}`;
}
