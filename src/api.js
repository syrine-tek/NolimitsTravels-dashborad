const configuredApiUrl = import.meta.env.VITE_API_URL?.trim();
const API_BASE_URL = configuredApiUrl
  ? configuredApiUrl.replace(/\/+$/, "")
  : import.meta.env.DEV
    ? "/api"
    : "";

async function request(path, options = {}) {
  if (!API_BASE_URL) {
    throw new Error("VITE_API_URL doit être configurée pour la production.");
  }

  let response;
  try {
    response = await fetch(`${API_BASE_URL}${path.startsWith("/") ? path : `/${path}`}`, {
      ...options,
      headers: {
        Accept: "application/json",
        ...(options.body === undefined ? {} : { "Content-Type": "application/json" }),
        ...options.headers,
      },
    });
  } catch {
    throw new Error(
      `Impossible de joindre l'API (${API_BASE_URL}). Vérifiez l'URL Render, le service backend et sa configuration CORS.`
    );
  }

  let result;
  try {
    result = await response.json();
  } catch {
    throw new Error(
      response.ok
        ? "L'API a renvoyé une réponse JSON invalide."
        : `Le serveur a renvoyé une réponse HTTP ${response.status} invalide.`
    );
  }

  if (!response.ok) {
    throw new Error(result?.message || `Erreur HTTP ${response.status}.`);
  }
  if (!result || typeof result !== "object" || !("data" in result)) {
    throw new Error("La réponse de l'API ne contient pas les données attendues.");
  }
  return result.data;
}

export const api = {
  get: (path) => request(path),
  post: (path, data) =>
    request(path, { method: "POST", body: JSON.stringify(data) }),
  put: (path, data) =>
    request(path, { method: "PUT", body: JSON.stringify(data) }),
  delete: (path) => request(path, { method: "DELETE" }),
};
