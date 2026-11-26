export type RelicId =
  | 'surge_bolt'
  | 'iron_latch'
  | 'quickstep_seal'
  | 'split_sigil'
  | 'ember_clip'
  | 'ward_ring'

export interface RelicDef {
  id: RelicId
  name: string
  blurb: string
  color: string
}

export interface PlayerStats {
  maxHp: number
  hp: number
  speed: number
  fireCooldown: number
  bulletSpeed: number
  bulletDamage: number
  splitChance: number
}

export const RELICS: RelicDef[] = [
  {
    id: 'surge_bolt',
    name: 'Surge Bolt',
    blurb: '+35% bullet damage & speed',
    color: '#e8a838',
  },
  {
    id: 'iron_latch',
    name: 'Iron Latch',
    blurb: '+1 max HP and heal 1',
    color: '#8ec5c9',
  },
  {
    id: 'quickstep_seal',
    name: 'Quickstep Seal',
    blurb: '+18% move speed',
    color: '#7fd0d8',
  },
  {
    id: 'split_sigil',
    name: 'Split Sigil',
    blurb: '+25% chance to fire a twin shot',
    color: '#d08cff',
  },
  {
    id: 'ember_clip',
    name: 'Ember Clip',
    blurb: 'Fire 20% faster',
    color: '#ff7a45',
  },
  {
    id: 'ward_ring',
    name: 'Ward Ring',
    blurb: 'Heal 2 HP',
    color: '#6ad18b',
  },
]

export function baseStats(): PlayerStats {
  return {
    maxHp: 5,
    hp: 5,
    speed: 210,
    fireCooldown: 0.22,
    bulletSpeed: 420,
    bulletDamage: 1,
    splitChance: 0,
  }
}

export function applyRelic(stats: PlayerStats, id: RelicId): void {
  switch (id) {
    case 'surge_bolt':
      stats.bulletDamage *= 1.35
      stats.bulletSpeed *= 1.35
      break
    case 'iron_latch':
      stats.maxHp += 1
      stats.hp = Math.min(stats.maxHp, stats.hp + 1)
      break
    case 'quickstep_seal':
      stats.speed *= 1.18
      break
    case 'split_sigil':
      stats.splitChance = Math.min(0.75, stats.splitChance + 0.25)
      break
    case 'ember_clip':
      stats.fireCooldown *= 0.8
      break
    case 'ward_ring':
      stats.hp = Math.min(stats.maxHp, stats.hp + 2)
      break
  }
}

export function pickThreeRelics(rng: () => number): RelicDef[] {
  const pool = [...RELICS]
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1))
    ;[pool[i], pool[j]] = [pool[j], pool[i]]
  }
  return pool.slice(0, 3)
}
