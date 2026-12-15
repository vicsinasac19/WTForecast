// Only the public backend address belongs in the phone app; the API key stays on the server.
/** @param {string} path @param {{ signal?: AbortSignal }} [options] */
export async function requestJson(path, { signal } = {}) {
  const baseUrl = process.env.EXPO_PUBLIC_API_URL?.trim().replace(/\/+$/, '');
  if (!baseUrl || !/^https?:\/\//.test(baseUrl)) {
    throw new Error('The weather service is not connected yet.');
  }
  const controller = new AbortController();
  const cancel = () => controller.abort();
  signal?.addEventListener('abort', cancel, { once: true });
  if (signal?.aborted) controller.abort();
  const timer = setTimeout(cancel, 35000);
  try {
    const response = await fetch(baseUrl + '/api' + path, { signal: controller.signal });
    const data = await response.json();
    if (!response.ok) throw new Error(data.message || 'The service is unavailable.');
    return data;
  } catch (error) {
    if (signal?.aborted) throw error;
    if (controller.signal.aborted) throw new Error('The request took too long. Please try again.', { cause: error });
    if (error instanceof TypeError || error instanceof SyntaxError) {
      throw new Error('Could not reach the weather service. Check your connection and try again.', { cause: error });
    }
    throw error;
  } finally {
    clearTimeout(timer);
    signal?.removeEventListener('abort', cancel);
  }
}
