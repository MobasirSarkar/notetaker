// Async adapter bridging the UI to the dedicated Web Worker for cryptography
let worker: Worker | null = null;
let messageId = 0;
const callbacks = new Map<number, { resolve: (val: any) => void; reject: (err: Error) => void }>();

function getWorker(): Worker {
  if (!worker) {
    worker = new Worker(new URL('./crypto.worker.ts', import.meta.url), { type: 'module' });
    worker.onmessage = (e) => {
      const { id, result, error } = e.data;
      if (callbacks.has(id)) {
        const { resolve, reject } = callbacks.get(id)!;
        callbacks.delete(id);
        if (error) reject(new Error(error));
        else resolve(result);
      }
    };
  }
  return worker;
}

function sendToWorker(payload: Record<string, unknown>): Promise<any> {
  return new Promise((resolve, reject) => {
    const id = ++messageId;
    callbacks.set(id, { resolve, reject });
    getWorker().postMessage({ id, ...payload });
  });
}

export function encryptConfig(password: string, data: Record<string, unknown>): Promise<string> {
  return sendToWorker({ type: 'encrypt', password, data });
}

export function decryptConfig(password: string, b64: string): Promise<Record<string, unknown>> {
  return sendToWorker({ type: 'decrypt', password, b64 });
}