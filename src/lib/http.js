/**
 * Bezpiecznie parsuje ciało odpowiedzi HTTP jako JSON, zwracając null przy pustym body (np. 204)
 * lub niepoprawnym formacie odpowiedzi.
 */
export async function safeParseJson(response) {
  const text = await response.text();
  if (!text) {
    return null;
  }
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
}
