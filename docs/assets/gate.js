const GATE_URL = 'data/gate.json';
const SESSION_KEY = 'course_hub_gate';

async function loadGate() {
  const res = await fetch(GATE_URL, { cache: 'no-store' });
  if (!res.ok) throw new Error('无法读取门禁配置（' + res.status + '）');
  return res.json();
}

function base64ToBytes(value) {
  const binary = atob(value);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) bytes[i] = binary.charCodeAt(i);
  return bytes;
}

function bytesToBase64(bytes) {
  let binary = '';
  bytes.forEach((byte) => { binary += String.fromCharCode(byte); });
  return btoa(binary);
}

async function deriveHash(password, gate) {
  if (!window.crypto || !window.crypto.subtle) {
    throw new Error('当前页面不是安全上下文，请用 https 或 localhost 访问');
  }
  const encoder = new TextEncoder();
  const key = await crypto.subtle.importKey(
    'raw',
    encoder.encode(password),
    'PBKDF2',
    false,
    ['deriveBits']
  );
  const bits = await crypto.subtle.deriveBits(
    {
      name: 'PBKDF2',
      hash: 'SHA-256',
      salt: base64ToBytes(gate.salt),
      iterations: Number(gate.iterations) || 310000
    },
    key,
    256
  );
  return bytesToBase64(new Uint8Array(bits));
}

function isConfigured(gate) {
  return Boolean(gate && gate.enabled && gate.configured && gate.hash && gate.salt);
}

export async function verify(password) {
  const gate = await loadGate();
  if (!isConfigured(gate)) {
    return { ok: false, reason: 'unconfigured', gate };
  }
  const hash = await deriveHash(password, gate);
  const ok = hash === gate.hash;
  if (ok) {
    sessionStorage.setItem(SESSION_KEY, JSON.stringify({
      gateVersion: gate.gateVersion || 1,
      unlockedAt: Date.now()
    }));
  }
  return { ok, reason: ok ? 'ok' : 'mismatch', gate };
}

export async function sessionState() {
  const gate = await loadGate();
  if (!isConfigured(gate)) {
    return { unlocked: false, gate };
  }
  let session = null;
  try {
    session = JSON.parse(sessionStorage.getItem(SESSION_KEY) || 'null');
  } catch (err) {
    session = null;
  }
  return {
    unlocked: Boolean(session) && session.gateVersion === (gate.gateVersion || 1),
    gate
  };
}

export function lock() {
  sessionStorage.removeItem(SESSION_KEY);
}

export { isConfigured };
