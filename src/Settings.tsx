import { GripVertical, Plus, X } from 'lucide-react'
import { Reorder, useDragControls } from 'motion/react'
import { useEffect, useRef, useState } from 'react'
import { findError } from './game'
import { randomName } from './names'

type Item = { id: string; name: string }
const toItem = (name: string): Item => ({ id: crypto.randomUUID(), name })

function Row({ item, number, onRename, onRemove }: { item: Item; number: number; onRename: (name: string) => void; onRemove: () => void }) {
  const controls = useDragControls()
  return (
    <Reorder.Item value={item} dragListener={false} dragControls={controls} className="flex select-none items-center gap-2 rounded-lg bg-ivory p-1.5 text-ink">
      <span className="cursor-grab touch-none p-1 active:cursor-grabbing" title="Drag to reorder" onPointerDown={e => controls.start(e)}>
        <GripVertical size={20} aria-hidden />
      </span>
      <span className="w-7 text-right font-display font-bold text-xl text-ruby">{number}</span>
      <input
        className="min-w-0 grow rounded border border-ink/20 bg-white px-2 py-1" aria-label={`Name of move ${number}`}
        value={item.name} maxLength={30} onChange={e => onRename(e.target.value)}
      />
      <button className="cursor-pointer rounded p-1 hover:bg-ruby hover:text-ivory" aria-label={`Remove ${item.name}`} onClick={onRemove}>
        <X size={20} aria-hidden />
      </button>
    </Reorder.Item>
  )
}

export default function Settings({ moves, onSave, onClose }: { moves: string[]; onSave: (moves: string[]) => void; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null)
  const [items, setItems] = useState(() => moves.map(toItem))
  const names = items.map(item => item.name.trim())
  const error = findError(names)
  const half = Math.floor(items.length / 2)

  useEffect(() => {
    const element = dialog.current!
    element.showModal()
    return () => element.close()
  }, [])

  return (
    <dialog
      ref={dialog} onCancel={onClose} aria-labelledby="settings-title"
      className="m-auto max-h-[90dvh] w-[min(32rem,94vw)] flex-col gap-4 rounded-2xl border-2 border-gold bg-felt-dark p-5 text-ivory backdrop:bg-black/60 open:flex"
    >
      <h2 id="settings-title" className="font-display font-bold text-3xl text-gold">Moves</h2>
      <p>
        The order sets the rules. The list is a circle: each move loses to the next {half === 1 ? 'one' : half} and beats the
        previous {half === 1 ? 'one' : half}. Drag moves to change what beats what.
      </p>
      <Reorder.Group values={items} onReorder={setItems} layoutScroll className="flex min-h-24 flex-col gap-2 overflow-y-auto">
        {items.map((item, i) => (
          <Row
            key={item.id} item={item} number={i + 1}
            onRename={name => setItems(items.map(other => (other.id === item.id ? { ...other, name } : other)))}
            onRemove={() => setItems(items.filter(other => other.id !== item.id))}
          />
        ))}
      </Reorder.Group>
      <button className="btn flex items-center justify-center gap-2" onClick={() => setItems([...items, toItem(randomName(names))])}>
        <Plus size={20} aria-hidden /> Add move
      </button>
      <p className="min-h-7 font-bold text-[#ff8d8d]" role="status">{error}</p>
      <div className="flex justify-end gap-3">
        <button className="btn" onClick={onClose}>Cancel</button>
        <button className="btn-gold" disabled={!!error} onClick={() => onSave(names)}>Save and deal</button>
      </div>
    </dialog>
  )
}
