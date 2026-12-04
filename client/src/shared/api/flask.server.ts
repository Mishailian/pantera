export function flaskUrl(path: string): string {
  const base = process.env.FLASK_API_URL;

  if (!base) {
    throw new Error("FLASK_API_URL is not configured");
  }

  return `${base.replace(/\/$/, "")}/${path.replace(/^\//, "")}`;
}
