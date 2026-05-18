export async function postJson({ url, apiKey, body, signal }) {
  const response = await fetch(url, {
    method: "POST",
    signal,
    headers: {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${apiKey}`
    },
    body: JSON.stringify(body)
  });

  const text = await response.text();
  let json;
  try {
    json = text ? JSON.parse(text) : {};
  } catch {
    json = undefined;
  }

  if (!response.ok) {
    const preview = text.slice(0, 300).replace(/\s+/g, " ");
    throw new Error(`HTTP ${response.status} ${response.statusText}${preview ? ` :: ${preview}` : ""}`);
  }

  return { response, text, json };
}

export function preview(value, max = 200) {
  return String(value ?? "").slice(0, max).replace(/\s+/g, " ");
}
