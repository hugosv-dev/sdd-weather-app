import type { ServiceErrorKind } from '../types/weather';

export class ServiceError extends Error {
  constructor(readonly kind: ServiceErrorKind) {
    super(kind);
    this.name = 'ServiceError';
  }
}

export async function fetchJson(
  url: string,
  options: { signal?: AbortSignal; timeoutMs?: number } = {},
): Promise<unknown> {
  const { signal, timeoutMs = 10_000 } = options;
  const controller = new AbortController();
  let timer: ReturnType<typeof setTimeout> | undefined;
  let onAbort: (() => void) | undefined;

  const cancellation = new Promise<never>((_, reject) => {
    onAbort = () => {
      controller.abort();
      reject(new DOMException('Operação cancelada', 'AbortError'));
    };
    if (signal?.aborted) {
      onAbort();
      return;
    }
    signal?.addEventListener('abort', onAbort, { once: true });
    timer = setTimeout(() => {
      controller.abort();
      reject(new ServiceError('timeout'));
    }, timeoutMs);
  });

  try {
    const request = async (): Promise<unknown> => {
      if (controller.signal.aborted) {
        throw new DOMException('Operação cancelada', 'AbortError');
      }
      let response: Response;
      try {
        response = await fetch(url, { signal: controller.signal });
      } catch (error) {
        if (error instanceof TypeError) throw new ServiceError('network');
        throw error;
      }
      if (!response.ok) throw new ServiceError(response.status === 429 ? 'rate-limit' : 'server');
      try {
        return await response.json();
      } catch (error) {
        if (error instanceof SyntaxError) throw new ServiceError('server');
        if (error instanceof TypeError) throw new ServiceError('network');
        throw error;
      }
    };
    return await Promise.race([cancellation, request()]);
  } finally {
    if (timer !== undefined) clearTimeout(timer);
    if (onAbort) signal?.removeEventListener('abort', onAbort);
  }
}
