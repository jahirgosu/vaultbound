export const W = 960
export const H = 540

export const ARENA = {
  x: 48,
  y: 48,
  w: W - 96,
  h: H - 96,
}

export const COLORS = {
  bgDeep: '#0d1f24',
  floor: '#143038',
  floorAlt: '#1a3c45',
  wall: '#1c4a52',
  wallHi: '#2a6f76',
  player: '#d6ecef',
  playerAccent: '#7fd0d8',
  enemy: '#6b3a4a',
  enemyEye: '#ff6b6b',
  bullet: '#e8a838',
  hp: '#e85d5d',
  hpEmpty: '#3a2228',
  text: '#e7f2f4',
  muted: '#9fb4b8',
  amber: '#e8a838',
  panel: 'rgba(8, 20, 24, 0.92)',
  door: '#e8a838',
}

export const PLAYER = {
  radius: 12,
  baseSpeed: 210,
  baseFireCooldown: 0.22,
  baseBulletSpeed: 420,
  baseBulletDamage: 1,
  baseMaxHp: 5,
  invulnTime: 0.7,
}

export const ENEMY = {
  radius: 11,
  baseSpeed: 70,
  baseHp: 2,
  contactDamage: 1,
}
