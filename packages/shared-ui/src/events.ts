// Cross-app event contract between the host and federated remotes.
export const ORDER_SELECTED_EVENT = 'shoply:order-selected';

export interface OrderSelection {
  orderId: string;
  date: string;
}

declare global {
  interface Window {
    // Last dispatched selection, so a remote that mounts late can catch up.
    __shoplyOrderSelection?: OrderSelection | null;
  }
}

export function emitOrderSelection(selection: OrderSelection | null): void {
  window.__shoplyOrderSelection = selection;
  window.dispatchEvent(
    new CustomEvent<OrderSelection | null>(ORDER_SELECTED_EVENT, { detail: selection })
  );
}

export function onOrderSelection(listener: (selection: OrderSelection | null) => void): () => void {
  const handler = (event: Event) => listener((event as CustomEvent<OrderSelection | null>).detail);
  window.addEventListener(ORDER_SELECTED_EVENT, handler);
  return () => window.removeEventListener(ORDER_SELECTED_EVENT, handler);
}
