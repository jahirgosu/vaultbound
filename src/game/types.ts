export type Phase =
  | 'title'
  | 'playing'
  | 'wave_clear'
  | 'relic_draft'
  | 'game_over'
  | 'paused'

export interface Vec {
  x: number
  y: number
}

export interface Bullet {
  x: number
  y: number
  vx: number
  vy: number
  r: number
  damage: number
  life: number
}

export interface Enemy {
  x: number
  y: number
  vx: number
  vy: number
  r: number
  hp: number
  maxHp: number
  speed: number
  hitFlash: number
}

export interface Particle {
  x: number
  y: number
  vx: number
  vy: number
  life: number
  maxLife: number
  color: string
  size: number
}
