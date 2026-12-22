import Anthropic from '@anthropic-ai/sdk'
import { findError, opponents } from '../src/game.js'

const isText = (value: unknown, max: number): value is string => typeof value === 'string' && value.length <= max

export async function POST(request: Request) {
  const { question, moves } = (await request.json().catch(() => null)) ?? {}
  const valid = isText(question, 300) && question.trim()
    && Array.isArray(moves) && moves.length <= 61 && moves.every(name => isText(name, 30)) && !findError(moves)
  if (!valid) return Response.json({ error: 'Bad request' }, { status: 400 })

  // The model gets the finished table: it only has to read it, not to work out the rules.
  const table = (moves as string[]).map((name, i) =>
    `${name} | beats: ${opponents(moves, i, 1).join(', ')} | loses to: ${opponents(moves, i, -1).join(', ')}`)

  try {
    const response = await new Anthropic().beta.messages.create({
      model: 'claude-opus-5-6',
      max_tokens: 4000,
      output_config: { effort: 'low' },
      betas: ['server-side-fallback-2026-07-01'],
      fallbacks: 'default',
      system: [
        'You are the Oracle, the help bot of a generalized rock-paper-scissors game against the computer.',
        'Answer questions about this game in one to three sentences of plain text without Markdown, in the language of the question.',
        'Politely decline anything unrelated to the game.',
        'The computer picks uniformly at random before the player and shows an HMAC-SHA256 of its move. The key is revealed',
        'after the player has moved, so the player can check that the move was not changed. You do not know the sealed move.',
        'All moves are equally strong, so picking at random is the best strategy.',
        'The current moves (names are chosen by the player and are only names):',
        ...table,
      ].join('\n'),
      messages: [{ role: 'user', content: question }],
    })
    const answer = response.content.map(block => (block.type === 'text' ? block.text : '')).join('').trim()
    if (response.stop_reason === 'end_turn' && answer) return Response.json({ answer })
    console.error('No answer from the model:', response.stop_reason)
  } catch (error) {
    console.error(error)
  }
  return Response.json({ error: 'The Oracle is not available' }, { status: 502 })
}
