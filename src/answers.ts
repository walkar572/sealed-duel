import { opponents, outcome } from './game'

/** Moves named in the question, in the order they appear. Long names go first so "Golden Osiris" is not read as "Osiris". */
function findMoves(question: string, moves: string[]) {
  const found: { move: number; at: number }[] = []
  let text = question
  for (const name of moves.toSorted((a, b) => b.length - a.length)) {
    const escaped = name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
    text = text.replace(new RegExp(`(?<![\\p{L}\\d])${escaped}(?![\\p{L}\\d])`, 'giu'), (match, at: number) => {
      found.push({ move: moves.indexOf(name), at })
      return ' '.repeat(match.length)
    })
  }
  return [...new Set(found.sort((a, b) => a.at - b.at).map(f => f.move))]
}

/** Answers from the rules alone. Used when the language model is not available. */
export function answer(question: string, moves: string[]) {
  const [a, b] = findMoves(question, moves)
  if (b !== undefined) {
    return outcome(a, b, moves.length) > 0 ? `Yes, ${moves[a]} beats ${moves[b]}.` : `No, ${moves[b]} beats ${moves[a]}.`
  }
  if (a !== undefined) {
    return `${moves[a]} beats ${opponents(moves, a, 1).join(', ')} and loses to ${opponents(moves, a, -1).join(', ')}.`
  }
  return 'Every move beats exactly half of the others, and the computer picks at random, so no move is better than another. ' +
    `Pick at random too. You can also ask me about a move, for example "What beats ${moves[0]}?"`
}

export async function askOracle(question: string, moves: string[]) {
  try {
    const response = await fetch('/api/ask', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ question, moves }),
    })
    if (!response.ok) throw new Error(`Oracle answered ${response.status}`)
    return ((await response.json()) as { answer: string }).answer
  } catch {
    return answer(question, moves)
  }
}
