const sessionKey = 'stockroom.session';
export let session = JSON.parse(sessionStorage.getItem(sessionKey) || 'null');
let pendingRefresh;

export function saveSession(value) {
  session = value;
  if (value) sessionStorage.setItem(sessionKey, JSON.stringify(value));
  else sessionStorage.removeItem(sessionKey);
}

async function request(path, { method = 'GET', body, token, signal } = {}) {
  const headers = { Accept: 'application/json' };
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  if (token) headers.Authorization = `Bearer ${token}`;

  const response = await fetch(`/api${path}`, {
    method, headers, signal, body: body === undefined ? undefined : JSON.stringify(body),
  });
  if (response.status === 204) return null;
  const data = await response.json().catch(() => null);
  if (!response.ok || data === null) {
    const validation = data?.errors?.map(({ path: field, msg }) => `${field} — ${msg}`).join('. ');
    const error = new Error(data?.message || validation || `The API request failed (${response.status}).`);
    error.status = response.status;
    error.code = data?.code;
    throw error;
  }
  return data;
}

export async function api(path, { auth = false, ...options } = {}) {
  const active = session;
  try {
    return await request(path, { ...options, token: auth ? active?.accessToken : undefined });
  } catch (error) {
    if (!auth || error.status !== 401 || !active?.refreshToken) throw error;
    if (session?.refreshToken !== active.refreshToken) throw error;
    if (session.accessToken === active.accessToken) {
      pendingRefresh ??= request('/auth/refresh', {
        method: 'POST', body: { refreshToken: active.refreshToken },
      }).then(({ accessToken }) => {
        if (session?.refreshToken === active.refreshToken) saveSession({ ...active, accessToken });
      }).finally(() => { pendingRefresh = undefined; });
      await pendingRefresh;
    }
    if (session?.refreshToken !== active.refreshToken) throw error;
    return request(path, { ...options, token: session.accessToken });
  }
}
