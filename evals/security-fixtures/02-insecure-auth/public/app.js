async function login(email, password) {
  const res = await fetch('/api/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email, password }) });
  const data = await res.json();
  if (data.token) localStorage.setItem('token', data.token);
  document.getElementById('message').innerHTML = data.error || `Welcome back, ${email}`;
}
function logout() { fetch('/api/logout', { method: 'POST' }); }
