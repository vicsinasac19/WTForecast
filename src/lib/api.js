// Relative URLs work through Vite's proxy locally and Express after deployment.
/** @param {string} path @param {{ signal?: AbortSignal }} [options] */
export async function requestJson(path, { signal } = {}) {
  const controller = new AbortController();
  const cancel = () => controller.abort();
  signal?.addEventListener('abort', cancel, { once: true });
  if (signal?.aborted) controller.abort();
  const timer = setTimeout(cancel, 35000);
  try {
    const response = await fetch('/api' + path, { signal: controller.signal });
    const data = await response.json();
    if (!response.ok) throw new Error(data.message || 'The service is unavailable.');
    return data;
  } catch (error) {
    if (signal?.aborted) throw error;
    if (controller.signal.aborted) throw new Error('The request took too long. Please try again.', { cause: error });
    if (error instanceof TypeError || error instanceof SyntaxError) {
      throw new Error('Could not reach the weather service. Please try again.', { cause: error });
    }
    throw error;
  } finally {
    clearTimeout(timer);
    signal?.removeEventListener('abort', cancel);
  }
}
