import os from 'os';

/**
 * Resolves the dynamic Base URL for QR codes and public links.
 * Automatically falls back to the machine's active local LAN IP address
 * so that mobile devices on the same local Wi-Fi can scan and access the form.
 */
export async function getAppUrl(): Promise<string> {
  const port = process.env.PORT || '3000';
  
  // Find local network IP address
  const interfaces = os.networkInterfaces();
  for (const name of Object.keys(interfaces)) {
    const networkInterface = interfaces[name];
    if (!networkInterface) continue;
    
    for (const iface of networkInterface) {
      // Filter for IPv4 and non-loopback/non-internal addresses
      if (iface.family === 'IPv4' && !iface.internal) {
        // Typically local Wi-Fi / Ethernet starts with 192.168 or 10.
        return `http://${iface.address}:${port}`;
      }
    }
  }

  return `http://localhost:${port}`;
}
