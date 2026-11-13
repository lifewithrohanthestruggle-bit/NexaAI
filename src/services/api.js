const API_BASE_URL = (process.env.EXPO_PUBLIC_API_URL || 'http://127.0.0.1:8000').replace(/\/$/, '');

async function request(path, options = {}) {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers: { 'Content-Type': 'application/json', ...options.headers },
  });
  if (!response.ok) {
    const error = new Error(`Ronix API returned ${response.status}`);
    error.status = response.status;
    throw error;
  }
  return response.json();
}

export async function getSystemStatus() {
  const result = await request('/api/v1/status');
  return {
    api: 'connected',
    ollama: result.ollama,
    postgres: result.postgres,
    metrics: result.metrics,
  };
}

export async function sendMessage(messages) {
  return request('/api/v1/chat', {
    method: 'POST',
    body: JSON.stringify({ messages }),
  });
}
