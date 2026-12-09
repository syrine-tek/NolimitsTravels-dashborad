const configuredApiUrl = import.meta.env.VITE_API_URL?.trim();
const API_BASE_URL = configuredApiUrl
  ? configuredApiUrl.replace(/\/+$/, "")
  : import.meta.env.DEV
    ? "/api"
    : "";

let accessToken = "";

const setAccessToken = (token) => {
  accessToken = token || "";
};

async function request(path, options = {}, requiresAuthentication = true) {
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
        ...(requiresAuthentication && accessToken
          ? { Authorization: `Bearer ${accessToken}` }
          : {}),
        ...options.headers,
      },
    });
  } catch {
    throw new Error(
      `Impossible de joindre l'API (${API_BASE_URL}). Vérifiez l'URL du backend, son état et sa configuration CORS.`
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
    const error = new Error(result?.message || `Erreur HTTP ${response.status}.`);
    error.status = response.status;
    if (response.status === 401 && requiresAuthentication && accessToken) {
      setAccessToken("");
      window.dispatchEvent(new Event("no-limits-auth-expired"));
    }
    throw error;
  }
  if (!result || typeof result !== "object" || !("data" in result)) {
    throw new Error("La réponse de l'API ne contient pas les données attendues.");
  }
  return result.data;
}

export const api = {
  hasSession: () => Boolean(accessToken),
  login: async (email, password) => {
    const result = await request(
      "/auth/login",
      { method: "POST", body: JSON.stringify({ email, password }) },
      false
    );
    if (typeof result?.token !== "string" || !result.token) {
      throw new Error("La réponse de connexion est invalide.");
    }
    setAccessToken(result.token);
    return result;
  },
  logout: () => setAccessToken(""),
  get: (path) => request(path),
  post: (path, data) =>
    request(path, { method: "POST", body: JSON.stringify(data) }),
  put: (path, data) =>
    request(path, { method: "PUT", body: JSON.stringify(data) }),
  delete: (path) => request(path, { method: "DELETE" }),
};
