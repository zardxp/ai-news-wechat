import { combinedLog, mergeDevices } from './devices.mjs';

export const localKey = 'next-ai:reading:v1';
const deviceKey = localKey + ':device';
const peersKey = localKey + ':peers';
const pairingKey = localKey + ':pair';
const updated = 'next-ai-reading-change';
export { updated };

export function snapshot() {
  let id = localStorage.getItem(deviceKey);
  if (!id) {
    id = Array.from(crypto.getRandomValues(new Uint8Array(16)), x => x.toString(16).padStart(2, '0')).join('');
    localStorage.setItem(deviceKey, id);
  }
  return mergeDevices(
    { version: 1, devices: JSON.parse(localStorage.getItem(peersKey) || '{}') },
    { version: 1, devices: { [id]: JSON.parse(localStorage.getItem(localKey) || '{}') } },
  );
}

export function readCombined() {
  try { return combinedLog(snapshot()); } catch { return null; }
}

export function accept(data: unknown) {
  const merged = mergeDevices(snapshot(), data);
  const id = localStorage.getItem(deviceKey)!;
  localStorage.setItem(localKey, JSON.stringify(merged.devices[id]));
  delete merged.devices[id];
  localStorage.setItem(peersKey, JSON.stringify(merged.devices));
  window.dispatchEvent(new Event(updated));
}

export function pairing() {
  try { return localStorage.getItem(pairingKey) || ''; } catch { return ''; }
}

export function disconnect() {
  localStorage.removeItem(pairingKey);
  window.dispatchEvent(new Event(updated));
}

export async function synchronize(code = pairing()) {
  if (!code) return;
  const prior = pairing();
  if (prior && prior !== code) throw Error('请先断开旧设备组');
  const [address, token] = code.split('#');
  if (!/^https:\/\/[^#?]+$/.test(address) || !/^[a-f0-9]{64}$/.test(token || '')) {
    throw Error('请检查配对码');
  }
  const response = await fetch(address, {
    method: 'POST', redirect: 'error', credentials: 'omit', cache: 'no-store',
    headers: { Authorization: 'Bearer ' + token, 'Content-Type': 'application/json' },
    body: JSON.stringify(snapshot()), signal: AbortSignal.timeout(12000),
  });
  if (!response.ok) throw Error('未能同步，请检查地址和配对码');
  const data = await response.json();
  if (prior !== pairing()) return;
  accept(data);
  localStorage.setItem(pairingKey, code);
  window.dispatchEvent(new Event(updated));
}
