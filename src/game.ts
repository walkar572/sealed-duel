/** 1 if move `a` beats move `b`, -1 if it loses, 0 for a draw. `n` is the (odd) number of moves. */
export const outcome = (a: number, b: number, n: number) => {
  const half = (n - 1) / 2
  return Math.sign(((a - b + half + n) % n) - half)
}

/** The moves that `a` beats (`result` = 1) or loses to (`result` = -1). */
export const opponents = (moves: string[], a: number, result: 1 | -1) =>
  moves.filter((_, b) => outcome(a, b, moves.length) === result)

export function findError(moves: string[]) {
  if (moves.some(name => !name)) return 'Every move needs a name.'
  if (new Set(moves.map(name => name.toLowerCase())).size < moves.length) return 'Two moves have the same name.'
  if (moves.length < 3) return 'The game needs at least 3 moves.'
  if (moves.length % 2 === 0) return 'The number of moves must be odd. Add or remove one.'
}
