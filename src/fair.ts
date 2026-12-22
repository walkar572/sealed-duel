export type Round = { move: number; key: string; hmac: string }

const toHex = (bytes: Uint8Array) => Array.from(bytes, b => b.toString(16).padStart(2, '0')).join('')

/** Uniform random integer in [0, max). Values from the incomplete last range are redrawn to avoid modulo bias. */
export function randomInt(max: number) {
  const limit = 2 ** 32 - (2 ** 32 % max)
  const buffer = new Uint32Array(1)
  do crypto.getRandomValues(buffer)
  while (buffer[0] >= limit)
  return buffer[0] % max
}

export async function hmacSha256(key: Uint8Array<ArrayBuffer>, message: string) {
  const algorithm = { name: 'HMAC', hash: 'SHA-256' }
  const cryptoKey = await crypto.subtle.importKey('raw', key, algorithm, false, ['sign'])
  return toHex(new Uint8Array(await crypto.subtle.sign('HMAC', cryptoKey, new TextEncoder().encode(message))))
}

/** Picks the computer's move and commits to it: the HMAC is shown at once, the key only after the player's move. */
export async function sealMove(moves: string[]): Promise<Round> {
  const move = randomInt(moves.length)
  const key = crypto.getRandomValues(new Uint8Array(32))
  return { move, key: toHex(key), hmac: await hmacSha256(key, moves[move]) }
}

/** Link to an independent calculator with the key and the move already filled in. */
export function verifyUrl(key: string, move: string) {
  const input = btoa(String.fromCharCode(...new TextEncoder().encode(move)))
  const recipe = `HMAC({'option':'Hex','string':'${key}'},'SHA256')`
  return `https://gchq.github.io/CyberChef/#recipe=${encodeURIComponent(recipe)}&input=${encodeURIComponent(input)}`
}
