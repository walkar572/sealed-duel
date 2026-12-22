import { MessageCircleQuestion, X } from 'lucide-react'
import { useEffect, useRef, useState, type FormEvent } from 'react'
import { askOracle } from './answers'

type Message = { mine: boolean; text: string }

export default function Oracle({ moves }: { moves: string[] }) {
  const [open, setOpen] = useState(false)
  const [question, setQuestion] = useState('')
  const [thinking, setThinking] = useState(false)
  const [messages, setMessages] = useState<Message[]>([])
  const end = useRef<HTMLDivElement>(null)

  useEffect(() => {
    end.current?.scrollIntoView({ block: 'nearest' })
  }, [messages, thinking])

  const ask = async (event: FormEvent) => {
    event.preventDefault()
    const text = question.trim()
    if (!text || thinking) return
    const add = (message: Message) => setMessages(previous => [...previous, message])
    add({ mine: true, text })
    setQuestion('')
    setThinking(true)
    add({ mine: false, text: await askOracle(text, moves) })
    setThinking(false)
  }

  if (!open) {
    return (
      <button className="btn-gold fixed right-4 bottom-4 flex items-center gap-2 shadow-lg shadow-black/40" onClick={() => setOpen(true)}>
        <MessageCircleQuestion size={22} aria-hidden /> Ask the Oracle
      </button>
    )
  }

  return (
    <aside
      aria-label="Oracle, the help bot"
      className="fixed right-4 bottom-4 flex h-[min(28rem,80dvh)] w-[min(22rem,92vw)] flex-col gap-3 rounded-2xl border-2 border-gold bg-felt-dark p-4 shadow-2xl shadow-black/60"
    >
      <div className="flex items-center justify-between">
        <h2 className="font-display font-bold text-2xl text-gold">The Oracle</h2>
        <button className="cursor-pointer rounded p-1 hover:bg-ivory/10" aria-label="Close the Oracle" onClick={() => setOpen(false)}>
          <X size={22} aria-hidden />
        </button>
      </div>
      <div className="flex grow flex-col gap-2 overflow-y-auto text-base" aria-live="polite">
        <p>Ask me about the rules, for example “What beats {moves[0]}?” or “What is the best strategy?”</p>
        {messages.map(({ mine, text }, i) => (
          <p key={i} className={`max-w-[88%] rounded-xl px-3 py-2 wrap-anywhere ${mine ? 'self-end bg-gold text-ink' : 'self-start bg-ivory text-ink'}`}>{text}</p>
        ))}
        {thinking && <p className="self-start animate-pulse">The Oracle is thinking…</p>}
        <div ref={end} />
      </div>
      <form className="flex gap-2" onSubmit={ask}>
        <input
          autoFocus className="min-w-0 grow rounded-lg bg-ivory px-3 py-1.5 text-ink" aria-label="Your question" placeholder="Your question"
          maxLength={300} value={question} onChange={e => setQuestion(e.target.value)}
        />
        <button className="btn-gold" disabled={thinking || !question.trim()}>Ask</button>
      </form>
    </aside>
  )
}
