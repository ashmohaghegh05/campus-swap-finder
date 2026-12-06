export default function handler(request, response) {
  response.setHeader("Cache-Control", "no-store");

  if (request.method !== "GET") {
    response.setHeader("Allow", "GET");
    return response.status(405).json({ error: "Use a GET request." });
  }

  const url = process.env.SUPABASE_URL?.trim();
  const key = process.env.SUPABASE_PUBLISHABLE_KEY?.trim();

  if (
    !/^https:\/\/[a-z0-9-]+\.supabase\.co\/?$/.test(url || "") ||
    !/^sb_publishable_[a-zA-Z0-9_-]+$/.test(key || "")
  ) {
    return response.status(200).json({ enabled: false });
  }

  return response.status(200).json({ enabled: true, url, key });
}
