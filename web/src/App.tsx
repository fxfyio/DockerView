import { useCallback, useState } from "react";
import { Masthead } from "./components/Masthead";
import { Telemetry } from "./components/Telemetry";
import { ServiceList } from "./components/ServiceList";
import { CommandPalette } from "./components/CommandPalette";
import { Coda } from "./components/Coda";
import { SettingsPanel } from "./components/SettingsPanel";
import { useServices } from "./hooks/useServices";
import { useHotkey } from "./hooks/useHotkey";
import { useSettings } from "./hooks/useSettings";
import { usePinned } from "./hooks/usePinned";

export function App() {
  const { settings, update, reset } = useSettings();
  const { data, error, loading } = useServices(settings.refreshInterval);
  const { pinned, toggle: togglePin, clear: clearPinned } = usePinned();

  const [paletteOpen, setPaletteOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);

  const togglePalette = useCallback((e: KeyboardEvent) => {
    e.preventDefault();
    setPaletteOpen((v) => !v);
  }, []);

  useHotkey({ key: "k", meta: true }, togglePalette);
  useHotkey({ key: "k", ctrl: true }, togglePalette);
  useHotkey({ key: "/" }, (e) => {
    if ((e.target as HTMLElement)?.tagName === "INPUT") return;
    e.preventDefault();
    setPaletteOpen(true);
  });

  // ⌘, opens settings
  useHotkey({ key: ",", meta: true }, (e) => {
    e.preventDefault();
    setSettingsOpen((v) => !v);
  });
  useHotkey({ key: ",", ctrl: true }, (e) => {
    e.preventDefault();
    setSettingsOpen((v) => !v);
  });

  if (loading && !data) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="text-center">
          <div className="label">Dockerview</div>
          <div className="mt-3 font-mono text-[14px] text-[var(--ink-mute)] shimmer px-3">
            polling docker socket…
          </div>
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="flex min-h-screen items-center justify-center px-6">
        <div className="max-w-md text-center">
          <div className="label" style={{ color: "var(--red)" }}>error</div>
          <div className="mt-3 text-[24px] font-medium tracking-tight text-[var(--ink)]">
            {error?.message ?? "could not reach the server"}
          </div>
          <p className="mt-3 font-han text-[13px] text-[var(--ink-mute)]">
            DockerView 无法加载 /api/services。后端是否在运行？
          </p>
        </div>
      </div>
    );
  }

  const { host, services, source, fetchedAt } = data;

  return (
    <div className="mx-auto max-w-[1500px]">
      <Masthead host={host} source={source} onOpenSettings={() => setSettingsOpen(true)} />
      <Telemetry host={host} services={services.filter((s) => settings.showHidden || !s.hidden)} />
      <ServiceList
        services={services}
        pinned={pinned}
        onTogglePin={togglePin}
        density={settings.density}
        showHidden={settings.showHidden}
        viewMode={settings.viewMode}
        onChangeViewMode={(m) => update("viewMode", m)}
      />
      <Coda host={host} fetchedAt={fetchedAt} />
      <CommandPalette
        open={paletteOpen}
        onClose={() => setPaletteOpen(false)}
        services={services.filter((s) => settings.showHidden || !s.hidden)}
      />
      <SettingsPanel
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        settings={settings}
        update={update}
        reset={reset}
        pinnedCount={pinned.size}
        clearPinned={clearPinned}
      />
    </div>
  );
}
