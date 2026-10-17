import { Alert } from 'react-native';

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

function emit(tone: FeedbackTone, message: string, durationMs?: number) {
  if (toastHandler) {
    toastHandler({ tone, message, durationMs });
    return;
  }
  const title =
    tone === 'success' ? 'C’est enregistré' : tone === 'error' ? 'Erreur' : 'INVORA';
  Alert.alert(title, message);
}

export const feedback = {
  success(message: string, durationMs?: number) {
    emit('success', message, durationMs);
  },
  error(message: string, durationMs?: number) {
    emit('error', message, durationMs);
  },
  info(message: string, durationMs?: number) {
    emit('info', message, durationMs);
  },
  warning(message: string, durationMs?: number) {
    emit('warning', message, durationMs);
  },
};
