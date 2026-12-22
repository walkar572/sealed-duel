import { Settings as Gear } from 'lucide-react'
import { motion } from 'motion/react'
import { useEffect, useState } from 'react'
import Card from './Card'
import Oracle from './Oracle'
import Settings from './Settings'
import { sealMove, verifyUrl, type Round } from './fair'
import { outcome } from './game'

const verdicts = { 1: 'You win', 0: 'Draw', [-1]: 'You lose' } as Record<number, string>

export default function App() {
  const [deal, setDeal] = useState({ moves: ['Rock', 'Paper', 'Scissors'] })
  const [round, setRound] = useState<Round>()
  const [pick, setPick] = useState<number>()
  const [hovered, setHovered] = useState<number>()
  const [settingsOpen, setSettingsOpen] = useState(false)
  const { moves } = deal

  // Every deal gets a fresh key and move, so changed rules never apply to an already sealed move.
  useEffect(() => {
    let current = true
    sealMove(deal.moves).then(sealed => current && setRound(sealed))
    return () => { current = false }
  }, [deal])

  const newRound = (nextMoves: string[]) => {
    setRound(undefined)
    setPick(undefined)
    setHovered(undefined)
    setDeal({ moves: nextMoves })
  }

  const result = round && pick !== undefined ? outcome(pick, round.move, moves.length) : undefined
  const played = result !== undefined
  const cardWidth = moves.length <= 5 ? 'w-24 sm:w-36' : moves.length <= 11 ? 'w-20 sm:w-28' : 'w-20'

  const ring = (move: number) => {
    if (played || hovered === undefined || hovered === move) return ''
    return outcome(hovered, move, moves.length) > 0 ? 'ring-4 ring-gold' : 'ring-4 ring-ruby'
  }

  return (
    <div className="mx-auto flex min-h-dvh max-w-6xl flex-col gap-6 px-4 pt-5 pb-20">
      <header className="flex items-center justify-between">
        <h1 className="font-display font-bold text-4xl text-gold sm:text-5xl">Sealed Duel</h1>
        <button className="btn flex items-center gap-2" onClick={() => setSettingsOpen(true)}>
          <Gear size={20} aria-hidden /> Settings
        </button>
      </header>

      <main className="flex grow flex-col items-center justify-evenly gap-6">
        <section className="grid grid-cols-2 items-center gap-x-8 gap-y-4 sm:grid-cols-[1fr_16rem_1fr]" aria-label="Table">
          <figure className="flex flex-col items-center gap-2">
            <div className={`aspect-[5/7] w-36 rounded-xl sm:w-44 ${played ? '' : 'border-2 border-dashed border-ivory/30'}`}>
              {played && (
                <motion.div className="size-full" initial={{ y: 120, opacity: 0 }} animate={{ y: 0, opacity: 1 }}>
                  <Card name={moves[pick!]} number={pick! + 1} />
                </motion.div>
              )}
            </div>
            <figcaption>You</figcaption>
          </figure>

          <div className="order-last col-span-2 flex flex-col items-center gap-3 text-center sm:order-none sm:col-span-1" aria-live="polite">
            {played ? (
              <>
                <motion.p
                  className={`font-display font-bold text-6xl leading-none ${result > 0 ? 'text-gold' : ''}`}
                  initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ delay: 0.5 }}
                >
                  {verdicts[result]}
                </motion.p>
                <button className="btn-gold" onClick={() => newRound(moves)}>Play again</button>
              </>
            ) : (
              <p className="text-xl text-balance">The computer has sealed its move. Pick yours.</p>
            )}
          </div>

          <figure className="flex flex-col items-center gap-2 perspective-distant">
            {/* The key remounts the card, so a new sealed card never flips back showing its face. */}
            <motion.div
              key={round?.hmac} className="relative aspect-[5/7] w-36 transform-3d sm:w-44"
              initial={false} animate={{ rotateY: played ? 180 : 0 }} transition={{ duration: 0.6 }}
            >
              <div className="card-back absolute inset-0 grid place-items-center rounded-xl border-4 border-ivory shadow-lg shadow-black/40 backface-hidden">
                <span className="grid size-20 place-items-center rounded-full bg-gold font-display font-bold text-2xl text-ink">sealed</span>
              </div>
              <div className="absolute inset-0 rotate-y-180 backface-hidden">
                {played && <Card name={moves[round!.move]} number={round!.move + 1} />}
              </div>
            </motion.div>
            <figcaption>Computer</figcaption>
          </figure>
        </section>

        <dl className="grid w-full max-w-3xl grid-cols-[auto_1fr] gap-x-4 gap-y-1 rounded-lg bg-black/25 px-4 py-3">
          <dt className="font-bold">HMAC</dt>
          <dd className="self-center font-mono text-sm break-all">{round?.hmac}</dd>
          <dt className="font-bold">Key</dt>
          <dd className="self-center font-mono text-sm break-all">{played ? round!.key : 'revealed after your move'}</dd>
          <dd className="col-span-2 text-sm text-ivory/80">
            {played ? (
              <>
                HMAC-SHA256 of “{moves[round!.move]}” with this key must equal the HMAC you saw before your move.{' '}
                <a className="font-bold text-gold underline" href={verifyUrl(round!.key, moves[round!.move])} target="_blank" rel="noreferrer">
                  Check it in CyberChef
                </a>
              </>
            ) : 'This fingerprint locks the computer’s move before you choose. Note it down to check it later.'}
          </dd>
        </dl>

        <section className="flex flex-col items-center gap-3" aria-label="Your moves">
          <div className="flex flex-wrap justify-center gap-3" onMouseLeave={() => setHovered(undefined)}>
            {moves.map((name, i) => (
              <button
                key={name} disabled={!round || played} onClick={() => setPick(i)}
                onMouseEnter={() => setHovered(i)} onFocus={() => setHovered(i)} onBlur={() => setHovered(undefined)}
                className={`aspect-[5/7] rounded-xl transition enabled:cursor-pointer enabled:hover:-translate-y-2 ${played ? 'opacity-40' : ''} ${cardWidth} ${ring(i)}`}
              >
                <Card name={name} number={i + 1} />
              </button>
            ))}
          </div>
          <p className="min-h-7 text-center">
            {!played && hovered !== undefined && (
              <>{moves[hovered]} beats the cards in <b className="text-gold">gold</b> and loses to the cards in <b className="text-[#ff8d8d]">red</b>.</>
            )}
          </p>
        </section>
      </main>

      {settingsOpen && (
        <Settings moves={moves} onClose={() => setSettingsOpen(false)} onSave={next => { newRound(next); setSettingsOpen(false) }} />
      )}
      <Oracle moves={moves} />
    </div>
  )
}
