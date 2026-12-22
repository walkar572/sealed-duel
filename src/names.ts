import {
  Anchor, Atom, Axe, Bell, Bird, Bug, Castle, CloudLightning, Clover, Compass, Crown, Drum, Eye, Feather, Fish,
  Flame, FlaskConical, Gem, Ghost, Hammer, Hourglass, KeyRound, Magnet, Moon, Mountain, Orbit, PawPrint, Rabbit,
  Rocket, Scissors, Scroll, Shell, Shield, Skull, Snail, Snowflake, Sparkles, Sun, Sword, Target, TreePine, Turtle,
  Waves, Wind, Zap, type LucideIcon,
} from 'lucide-react'
import { randomInt } from './fair'

const icons: Record<string, LucideIcon> = {
  Rock: Mountain, Paper: Scroll, Scissors, Osiris: Eye, Anubis: PawPrint, Fire: Flame, Storm: CloudLightning,
  Frost: Snowflake, Thunder: Zap, Gale: Wind, Tide: Waves, Sun, Moon, Comet: Orbit, Atom, Crystal: Gem, Crown, Dagger: Sword,
  Shield, Hammer, Axe, Arrow: Target, Raven: Bird, Leviathan: Fish, Kraken: Shell, Scarab: Bug, Tortoise: Turtle, Hare: Rabbit,
  Snail, Ghost, Skull, Elixir: FlaskConical, Hourglass, Key: KeyRound, Tower: Castle, Bell, Drum, Anchor, Compass,
  Magnet, Feather, Clover, Pine: TreePine, Rocket,
}
const epithets = ['Ancient', 'Astral', 'Burning', 'Crimson', 'Cursed', 'Frozen', 'Golden', 'Hidden', 'Iron', 'Lunar', 'Roaring', 'Silent', 'Wild']

export const iconFor = (name: string) => icons[name.split(' ').at(-1)!] ?? Sparkles

const pick = (list: string[]) => list[randomInt(list.length)]

/** A name that is not taken yet: "Osiris", then "Golden Osiris" once the plain names run out. */
export function randomName(taken: string[]) {
  const names = Object.keys(icons)
  const free = names.filter(name => !taken.includes(name))
  let name = pick(free.length ? free : names)
  while (taken.includes(name)) name = `${pick(epithets)} ${name}`
  return name
}
