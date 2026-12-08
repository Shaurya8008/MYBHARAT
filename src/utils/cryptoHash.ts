/**
 * Generates a mock SHA-256 cryptographic hash fragment for in-transit telemetry packets.
 */
export function generatePacketHash(): string {
  const p1 = Math.floor(1000 + Math.random() * 9000).toString(16).toUpperCase();
  const p2 = Math.floor(1000 + Math.random() * 9000).toString(16).toUpperCase();
  return `0x${p1}...${p2}`;
}

