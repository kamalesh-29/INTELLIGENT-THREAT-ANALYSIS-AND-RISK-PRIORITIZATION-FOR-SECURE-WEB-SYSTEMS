const API = "http://localhost:5000";

export async function getLogs() {
	const res = await fetch(`${API}/logs`);
	if (!res.ok) throw new Error(`Failed to fetch logs: ${res.status}`);
	return res.json();
}

export async function sendPredict(data) {
	const res = await fetch(`${API}/predict`, {
		method: "POST",
		headers: { "Content-Type": "application/json" },
		body: JSON.stringify(data)
	});
	if (!res.ok) throw new Error(`Predict failed: ${res.status}`);
	return res.json();
}

export async function clearLogs() {
	const res = await fetch(`${API}/clear`, { method: "POST" });
	if (!res.ok) throw new Error(`Clear logs failed: ${res.status}`);
	return res.json();
}

export async function getStats() {
	const res = await fetch(`${API}/stats`);
	if (!res.ok) throw new Error(`Stats fetch failed: ${res.status}`);
	return res.json();
}

export async function getBlocked() {
  const res = await fetch(`${API}/blocked`);
  if (!res.ok) throw new Error(`Blocked fetch failed: ${res.status}`);
  return res.json();
}

export async function getLogsByIp(ip, limit = 50) {
	const res = await fetch(`${API}/logs_by_ip?ip=${encodeURIComponent(ip)}&limit=${limit}`);
	if (!res.ok) throw new Error(`Logs by IP fetch failed: ${res.status}`);
	return res.json();
}

export async function checkIpStatus() {
	const res = await fetch(`${API}/check-ip-status`);
	if (!res.ok) throw new Error(`Check IP status failed: ${res.status}`);
	return res.json();
}

export async function blockIp(ip, reason = "manual", block_seconds = 3600) {
	const res = await fetch(`${API}/block_ip`, {
		method: "POST",
		headers: { "Content-Type": "application/json" },
		body: JSON.stringify({ ip, reason, block_seconds })
	});
	if (!res.ok) throw new Error(`Block IP failed: ${res.status}`);
	return res.json();
}

export async function unblockIp(ip) {
	const res = await fetch(`${API}/unblock_ip`, {
		method: "POST",
		headers: { "Content-Type": "application/json" },
		body: JSON.stringify({ ip })
	});
	if (!res.ok) throw new Error(`Unblock IP failed: ${res.status}`);
	return res.json();
}

export async function getUsers() {
	const res = await fetch(`${API}/users`);
	if (!res.ok) throw new Error(`Users fetch failed: ${res.status}`);
	return res.json();
}

export async function registerUser(email, password, username = null) {
	const body = { email, password };
	if (username) body.username = username;
	const res = await fetch(`${API}/register`, {
		method: "POST",
		headers: { "Content-Type": "application/json" },
		body: JSON.stringify(body)
	});
	return res;
}

export async function loginUser(email, password) {
	const res = await fetch(`${API}/login`, {
		method: "POST",
		headers: { "Content-Type": "application/json" },
		body: JSON.stringify({ email, password })
	});
	return res;
}

export default { getLogs, sendPredict, clearLogs, getStats, getBlocked, getLogsByIp, checkIpStatus, blockIp, unblockIp, getUsers, registerUser, loginUser };
