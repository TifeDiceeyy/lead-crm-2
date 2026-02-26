export async function callWorkflow(webhookUrl: string, payload?: object, method: "GET" | "POST" = "POST") {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 30_000);
  try {
    const options: RequestInit = {
      method,
      headers: { "Content-Type": "application/json" },
      signal: controller.signal,
    };
    if (method === "POST" && payload) {
      options.body = JSON.stringify(payload);
    }
    const res = await fetch(webhookUrl, options);
    if (!res.ok) throw new Error(`Workflow error: ${res.status}`);
    const data = await res.json();
    return Array.isArray(data) ? data[0] : data;
  } finally {
    clearTimeout(timeout);
  }
}
