import { NativeModules, Platform } from 'react-native';

const INGEST = 'http://127.0.0.1:7434/ingest/b7196700-1367-4ab1-aab9-c4e5bc2da469';

type AgentDebugInput = {
  hypothesisId: string;
  location: string;
  message: string;
  data?: Record<string, unknown>;
  runId?: string;
};

/** Debug ingest: localhost (web) + Metro host (iOS device cannot reach 127.0.0.1). */
export function agentDebugLog(input: AgentDebugInput) {
  const payload = {
    sessionId: '1f7493',
    runId: input.runId ?? 'pre',
    hypothesisId: input.hypothesisId,
    location: input.location,
    message: input.message,
    data: { platform: Platform.OS, ...(input.data ?? {}) },
    timestamp: Date.now(),
  };
  const body = JSON.stringify(payload);
  const headers = { 'Content-Type': 'application/json', 'X-Debug-Session-Id': '1f7493' };
  fetch(INGEST, { method: 'POST', headers, body }).catch(() => {});
  try {
    const scriptURL = String(NativeModules.SourceCode?.scriptURL ?? '');
    const m = scriptURL.match(/https?:\/\/([^/:]+):(\d+)/);
    if (!m) return;
    const host = m[1];
    const port = m[2];
    if (host && host !== '127.0.0.1') {
      fetch(`http://${host}:7434/ingest/b7196700-1367-4ab1-aab9-c4e5bc2da469`, {
        method: 'POST',
        headers,
        body,
      }).catch(() => {});
    }
    fetch(`http://${host}:${port}/__invora_debug_log`, { method: 'POST', headers, body }).catch(
      () => {},
    );
  } catch {
    /* ignore */
  }
}
