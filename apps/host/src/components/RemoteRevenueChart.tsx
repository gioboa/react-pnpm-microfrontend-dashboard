import { useEffect, useRef, useState } from 'react';

// Mounts the federated React 19 widget from apps/remote into a plain DOM node.
export function RemoteRevenueChart() {
  const ref = useRef<HTMLDivElement>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let disposed = false;
    let cleanup: (() => void) | undefined;
    import('remote/RevenueChart')
      .then((widget) => {
        if (disposed || !ref.current) return;
        cleanup = widget.mount(ref.current);
      })
      .catch(() => setFailed(true));
    return () => {
      disposed = true;
      cleanup?.();
    };
  }, []);

  if (failed) {
    return (
      <div className="rounded-xl border border-hairline bg-surface p-5">
        <p className="text-sm font-medium">Revenue by day</p>
        <div className="mt-4 flex h-48 items-center justify-center rounded-lg border border-dashed border-hairline text-sm text-ink-muted">
          Remote chart unavailable — is apps/remote running?
        </div>
      </div>
    );
  }

  return <div ref={ref} />;
}
