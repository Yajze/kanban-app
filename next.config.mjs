import os from 'node:os';

function getLocalDevOrigins() {
  const origins = new Set([
    '127.0.0.1',
    '127.*.*.*',
    '[::1]',
    '::1',
    '0.0.0.0',
    '10.*.*.*',
    '192.168.*.*',
  ]);

  for (let secondOctet = 16; secondOctet <= 31; secondOctet += 1) {
    origins.add(`172.${secondOctet}.*.*`);
  }

  const hostname = os.hostname();
  if (hostname) {
    origins.add(hostname);
    origins.add(`${hostname}.local`);
  }

  const interfaces = os.networkInterfaces();
  for (const entries of Object.values(interfaces)) {
    for (const entry of entries || []) {
      if (!entry?.address) {
        continue;
      }
      if (entry.family === 'IPv6') {
        const cleanAddress = entry.address.split('%')[0];
        origins.add(`[${cleanAddress}]`);
        origins.add(cleanAddress);
      } else {
        origins.add(entry.address);
      }
    }
  }

  return Array.from(origins);
}

/** @type {import('next').NextConfig} */
const nextConfig = {
  // Wyłączamy bundlowanie natywnego modułu SQLite przez Next.js po stronie serwera
  serverExternalPackages: ['better-sqlite3'],
  // Pozwalamy na lokalny dostęp w trybie deweloperskim także przez 127.0.0.1, [::1] i adresy sieci lokalnej
  allowedDevOrigins: getLocalDevOrigins(),
};

export default nextConfig;
