import { iconFor } from './names'

/** Face of a card. All sizes inside are relative to the card width. */
export default function Card({ name, number }: { name: string; number: number }) {
  const Icon = iconFor(name)
  return (
    <div className="@container size-full">
      <div className="relative flex size-full flex-col items-center justify-between rounded-[7cqw] bg-ivory p-[5cqw] text-ink shadow-lg shadow-black/40">
        <div className="absolute inset-[4cqw] rounded-[5cqw] border border-ruby/50" />
        <span className="font-display font-bold text-[17cqw] leading-tight text-ruby">{number}</span>
        <Icon className="size-[48cqw]" strokeWidth={1.25} aria-hidden />
        <span className="line-clamp-2 w-full px-[4cqw] pb-[5cqw] text-center text-[13cqw] leading-none font-bold wrap-anywhere">{name}</span>
      </div>
    </div>
  )
}
