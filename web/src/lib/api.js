async function req(method, path, body) {
  const opts = { method, credentials: 'same-origin', headers: {} };
  if (body instanceof FormData) {
    opts.body = body;
  } else if (body !== undefined) {
    opts.headers['Content-Type'] = 'application/json';
    opts.body = JSON.stringify(body);
  }
  const res = await fetch(path, opts);
  let data = null;
  try {
    data = await res.json();
  } catch {
    /* no body */
  }
  if (!res.ok) {
    const err = new Error((data && data.error) || `Request failed (${res.status})`);
    err.status = res.status;
    throw err;
  }
  return data;
}

export const api = {
  status: () => req('GET', '/api/status'),
  roster: () => req('GET', '/api/roster'),
  me: () => req('GET', '/api/me'),
  login: (payload) => req('POST', '/api/auth/login', payload),
  logout: () => req('POST', '/api/auth/logout'),
  reveal: () => req('GET', '/api/reveal'),
  openReveal: () => req('POST', '/api/reveal/open'),
  // admin
  adminOverview: () => req('GET', '/api/admin/overview'),
  adminAddParticipants: (people) => req('POST', '/api/admin/participants', { people }),
  adminDeleteParticipant: (id) => req('DELETE', `/api/admin/participant/${id}`),
  adminResetPin: (id) => req('POST', `/api/admin/participant/${id}/reset-pin`),
  adminConfig: (payload) => req('PUT', '/api/admin/config', payload),
  adminSetForced: (forced) => req('PUT', '/api/admin/forced', { forced }),
  adminExclude: (id, excluded) => req('POST', `/api/admin/participant/${id}/exclude`, { excluded }),
  adminDraw: () => req('POST', '/api/admin/draw'),
  adminResetDraw: () => req('POST', '/api/admin/reset-draw'),
};
