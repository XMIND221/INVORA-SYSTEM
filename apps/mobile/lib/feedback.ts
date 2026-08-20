export type FeedbackTone = 'success' | 'error' | 'info' | 'warning';

export type ToastPayload = {
  tone: FeedbackTone;
  message: string;
  durationMs?: number;
};

type ToastHandler = (payload: ToastPayload) => void;

let toastHandler: ToastHandler | null = null;

export function registerToastHandler(handler: ToastHandler | null) {
  toastHandler = handler;
}

export const feedback = {
  success(message: string, durationMs?: number) {
    toastHandler?.({ tone: 'success', message, durationMs });
  },
  error(message: string, durationMs?: number) {
    toastHandler?.({ tone: 'error', message, durationMs });
  },
  info(message: string, durationMs?: number) {
    toastHandler?.({ tone: 'info', message, durationMs });
  },
  warning(message: string, durationMs?: number) {
    toastHandler?.({ tone: 'warning', message, durationMs });
  },
};
