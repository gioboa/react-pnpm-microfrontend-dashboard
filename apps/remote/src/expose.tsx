import { createRoot } from 'react-dom/client';
import { RevenueChart } from './RevenueChart';

// Exposed as a mount function rather than a component: the host runs React 18
// while this remote renders with its own React 19 root, so no React instance
// crosses the federation boundary.
export function mount(el: HTMLElement): () => void {
  const root = createRoot(el);
  root.render(<RevenueChart />);
  return () => root.unmount();
}
