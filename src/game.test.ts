import { createHmac } from 'node:crypto'
import { expect, test } from 'vitest'
import { hmacSha256, randomInt, sealMove } from './fair'
import { findError, opponents, outcome } from './game'
import { answer } from './answers'
import { randomName } from './names'

const classic = ['Rock', 'Paper', 'Scissors']

test('classic rules', () => {
  expect(outcome(1, 0, 3)).toBe(1) // Paper beats Rock
  expect(outcome(2, 1, 3)).toBe(1) // Scissors beat Paper
  expect(outcome(0, 2, 3)).toBe(1) // Rock beats Scissors
})

test.each([3, 5, 7, 21, 101])('rules are balanced and antisymmetric for %i moves', n => {
  const moves = Array.from({ length: n }, (_, i) => `m${i}`)
  for (let a = 0; a < n; a++) {
    expect(opponents(moves, a, 1)).toHaveLength((n - 1) / 2)
    expect(opponents(moves, a, -1)).toHaveLength((n - 1) / 2)
    for (let b = 0; b < n; b++) expect(outcome(a, b, n) + outcome(b, a, n)).toBe(0)
  }
})

test('HMAC matches RFC 4231 test case 2 and Node crypto', async () => {
  expect(await hmacSha256(new TextEncoder().encode('Jefe'), 'what do ya want for nothing?'))
    .toBe('5bdcc146bf60754e6a042426089575c75a003f089d2739839dec58b964ec3843')
  const moves = ['Камень', 'Paper', '✂️']
  const { move, key, hmac } = await sealMove(moves)
  expect(key).toHaveLength(64)
  expect(createHmac('sha256', Buffer.from(key, 'hex')).update(moves[move]).digest('hex')).toBe(hmac)
})

test('random moves cover the range evenly', () => {
  const counts = Array(5).fill(0)
  for (let i = 0; i < 50_000; i++) counts[randomInt(5)]++
  for (const count of counts) expect(Math.abs(count - 10_000)).toBeLessThan(600)
})

test('generated names never repeat, even past the end of the list', () => {
  const names = [...classic]
  for (let i = 0; i < 900; i++) names.push(randomName(names))
  expect(new Set(names).size).toBe(903)
  expect(names.join()).not.toMatch(/undefined|untitled/i)
})

test('settings validation', () => {
  expect(findError(classic)).toBeUndefined()
  expect(findError(['Rock'])).toMatch('at least 3')
  expect(findError([...classic, 'Fire'])).toMatch('odd')
  expect(findError(['Rock', 'rock', 'Fire'])).toMatch('same name')
  expect(findError(['Rock', '', 'Fire'])).toMatch('needs a name')
})

test('built-in answers', () => {
  expect(answer('Does Paper beat Rock?', classic)).toBe('Paper beats Rock.')
  expect(answer('does rock beat paper?', classic)).toBe('Paper beats Rock.')
  expect(answer('Does Rock lose to Paper?', classic)).toBe('Paper beats Rock.')
  expect(answer('What move wins against Osiris?', ['Osiris', 'Fire', 'Golden Osiris'])).toBe('Osiris beats Golden Osiris and loses to Fire.')
  expect(answer('Does Golden Osiris beat Fire?', ['Osiris', 'Fire', 'Golden Osiris'])).toBe('Golden Osiris beats Fire.')
  expect(answer('Is a Rocket any good?', classic)).toMatch('at random')
  expect(answer('What is the best strategy?', classic)).toMatch('at random')
})
