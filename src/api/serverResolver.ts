const GITHUB_GIST_ID = 'c65a4db042652c482293d627f9c2e579';
const FALLBACK_BASE_URL = 'https://rpg-coins-satisfied-specifically.trycloudflare.com';

let cachedBaseUrl: string | null = null;

export function getCachedServerUrl(): string {
  return cachedBaseUrl || localStorage.getItem('jessmi_server_url') || FALLBACK_BASE_URL;
}

export async function resolveServerUrl(forceRefresh = false): Promise<string> {
  if (!forceRefresh && cachedBaseUrl) {
    return cachedBaseUrl;
  }

  // Si está corriendo localmente en la misma PC servidor, permite override opcional via VITE_API_URL
  const envUrl = import.meta.env.VITE_API_URL as string | undefined;
  if (envUrl && envUrl.trim().length > 0) {
    const clean = envUrl.trim().replace(/\/+$/, '');
    cachedBaseUrl = clean;
    return clean;
  }

  try {
    const rawRes = await fetch(
      `https://gist.githubusercontent.com/raw/${GITHUB_GIST_ID}/jessmi_server.json?t=${Date.now()}`,
      { cache: 'no-store' }
    );
    if (rawRes.ok) {
      const json = (await rawRes.json()) as { api_url?: string };
      if (json.api_url && json.api_url.startsWith('https://')) {
        const clean = json.api_url.trim().replace(/\/+$/, '');
        cachedBaseUrl = clean;
        localStorage.setItem('jessmi_server_url', clean);
        return clean;
      }
    }
  } catch {
    // Fallback al endpoint REST de Gist
  }

  try {
    const apiRes = await fetch(`https://api.github.com/gists/${GITHUB_GIST_ID}?t=${Date.now()}`, {
      cache: 'no-store',
    });
    if (apiRes.ok) {
      const data = (await apiRes.json()) as {
        files?: { 'jessmi_server.json'?: { content?: string } };
      };
      const content = data.files?.['jessmi_server.json']?.content;
      if (content) {
        const parsed = JSON.parse(content) as { api_url?: string };
        if (parsed.api_url && parsed.api_url.startsWith('https://')) {
          const clean = parsed.api_url.trim().replace(/\/+$/, '');
          cachedBaseUrl = clean;
          localStorage.setItem('jessmi_server_url', clean);
          return clean;
        }
      }
    }
  } catch {
    // Usar URL de respaldo
  }

  return getCachedServerUrl();
}
