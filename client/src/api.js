export const TOKEN_KEY = 'budolz_token';

export const getToken = () => localStorage.getItem(TOKEN_KEY);

// One helper for every request to the server. Adds the login token automatically.
export async function api(path, { method = 'GET', body } = {}) {
  const headers = {};
  if (body) headers['Content-Type'] = 'application/json';
  const token = getToken();
  if (token) headers.Authorization = 'Bearer ' + token;

  const res = await fetch('/api' + path, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.message || 'Something went wrong');
  return data;
}

// "tshirt.png" -> /images/tshirt.png   (full links like https://... are used as-is)
export const imgUrl = (name) => {
  if (!name) return '/images/placeholder.svg';
  return /^https?:\/\//i.test(name) ? name : '/images/' + name;
};

export const peso = (n) => '₱' + Number(n || 0).toLocaleString('en-PH');

export const fmtDate = (d) =>
  new Date(d).toLocaleDateString('en-PH', { year: 'numeric', month: 'short', day: 'numeric' });
