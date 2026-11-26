import { ARENA, COLORS, ENEMY, H, PLAYER, W } from './constants'
import { Input } from './input'
import {
  applyRelic,
  baseStats,
  pickThreeRelics,
  type PlayerStats,
  type RelicDef,
} from './relics'
import type { Bullet, Enemy, Particle, Phase, Vec } from './types'

function clamp(v: number, min: number, max: number) {
  return Math.max(min, Math.min(max, v))
}

function dist(a: Vec, b: Vec) {
  return Math.hypot(a.x - b.x, a.y - b.y)
}

function mulberry32(seed: number) {
  return () => {
    seed |= 0
    seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export class Game {
  private ctx: CanvasRenderingContext2D
  private input: Input
  private phase: Phase = 'title'
  private last = 0

  private room = 1
  private enemiesRemainingToSpawn = 0
  private spawnTimer = 0
  private fireTimer = 0
  private invuln = 0
  private clearBanner = 0

  private player = { x: W / 2, y: H / 2, r: PLAYER.radius }
  private stats: PlayerStats = baseStats()
  private bullets: Bullet[] = []
  private enemies: Enemy[] = []
  private particles: Particle[] = []
  private relicsOwned: string[] = []
  private draftOptions: RelicDef[] = []
  private draftHover = -1
  private rng = mulberry32(Date.now() % 1e9)
  private runSeed = Date.now() % 1e9

  private floorPattern: { x: number; y: number }[] = []

  constructor(canvas: HTMLCanvasElement) {
    const ctx = canvas.getContext('2d')
    if (!ctx) throw new Error('Canvas 2D unsupported')
    this.ctx = ctx
    this.input = new Input()
    this.input.attach(canvas)
    this.buildFloor()
  }

  start() {
    this.last = performance.now()
    const frame = (now: number) => {
      const dt = Math.min(0.033, (now - this.last) / 1000)
      this.last = now
      this.update(dt)
      this.draw()
      this.input.endFrame()
      requestAnimationFrame(frame)
    }
    requestAnimationFrame(frame)
  }

  private buildFloor() {
    this.floorPattern = []
    for (let y = ARENA.y; y < ARENA.y + ARENA.h; y += 24) {
      for (let x = ARENA.x; x < ARENA.x + ARENA.w; x += 24) {
        if ((x + y) % 48 === 0) this.floorPattern.push({ x, y })
      }
    }
  }

  private resetRun() {
    this.room = 1
    this.stats = baseStats()
    this.relicsOwned = []
    this.bullets = []
    this.enemies = []
    this.particles = []
    this.player.x = W / 2
    this.player.y = H / 2
    this.invuln = 0
    this.fireTimer = 0
    this.runSeed = (Date.now() ^ (Math.random() * 1e9)) >>> 0
    this.rng = mulberry32(this.runSeed)
    this.beginRoom()
    this.phase = 'playing'
  }

  private enemiesForRoom(room: number) {
    return 4 + room * 2
  }

  private enemySpeed(room: number) {
    return ENEMY.baseSpeed + (room - 1) * 8
  }

  private enemyHp(room: number) {
    return ENEMY.baseHp + Math.floor((room - 1) / 2)
  }

  private beginRoom() {
    this.enemies = []
    this.bullets = []
    this.enemiesRemainingToSpawn = this.enemiesForRoom(this.room)
    this.spawnTimer = 0.35
    this.clearBanner = 0
    this.player.x = W / 2
    this.player.y = H / 2
  }

  private spawnEnemy() {
    const side = Math.floor(this.rng() * 4)
    const margin = 28
    let x = ARENA.x + margin
    let y = ARENA.y + margin
    if (side === 0) {
      x = ARENA.x + margin + this.rng() * (ARENA.w - margin * 2)
      y = ARENA.y + margin
    } else if (side === 1) {
      x = ARENA.x + margin + this.rng() * (ARENA.w - margin * 2)
      y = ARENA.y + ARENA.h - margin
    } else if (side === 2) {
      x = ARENA.x + margin
      y = ARENA.y + margin + this.rng() * (ARENA.h - margin * 2)
    } else {
      x = ARENA.x + ARENA.w - margin
      y = ARENA.y + margin + this.rng() * (ARENA.h - margin * 2)
    }

    // Keep spawn away from player
    if (dist({ x, y }, this.player) < 100) {
      x = clamp(x + 120, ARENA.x + margin, ARENA.x + ARENA.w - margin)
    }

    const hp = this.enemyHp(this.room)
    this.enemies.push({
      x,
      y,
      vx: 0,
      vy: 0,
      r: ENEMY.radius,
      hp,
      maxHp: hp,
      speed: this.enemySpeed(this.room) * (0.9 + this.rng() * 0.2),
      hitFlash: 0,
    })
  }

  private update(dt: number) {
    if (this.phase === 'title') {
      if (this.input.pressed('enter') || this.input.pressed(' ') || this.input.pressed('e')) {
        this.resetRun()
      } else {
        this.handleTitleClick()
      }
      return
    }

    if (this.phase === 'game_over') {
      if (this.input.pressed('enter') || this.input.pressed('r') || this.input.pressed(' ')) {
        this.resetRun()
      }
      this.handleGameOverClick()
      return
    }

    if (this.phase === 'relic_draft') {
      this.updateDraftHover()
      this.handleDraftSelect()
      return
    }

    if (this.input.pressed('escape')) {
      this.phase = this.phase === 'paused' ? 'playing' : this.phase === 'playing' ? 'paused' : this.phase
    }

    if (this.phase === 'paused') return

    if (this.phase === 'wave_clear') {
      this.clearBanner -= dt
      if (this.clearBanner <= 0) {
        this.draftOptions = pickThreeRelics(this.rng)
        this.draftHover = -1
        this.phase = 'relic_draft'
      }
      this.updateParticles(dt)
      return
    }

    if (this.phase !== 'playing') return

    this.updatePlaying(dt)
  }

  private titleClickArmed = false
  private handleTitleClick() {
    if (this.input.mouseDown) this.titleClickArmed = true
    if (this.titleClickArmed && !this.input.mouseDown) {
      this.titleClickArmed = false
      this.resetRun()
    }
  }

  private goClickArmed = false
  private handleGameOverClick() {
    if (this.input.mouseDown) this.goClickArmed = true
    if (this.goClickArmed && !this.input.mouseDown) {
      this.goClickArmed = false
      this.resetRun()
    }
  }

  private updatePlaying(dt: number) {
    this.invuln = Math.max(0, this.invuln - dt)
    this.fireTimer = Math.max(0, this.fireTimer - dt)

    const move = this.input.moveVector()
    this.player.x += move.x * this.stats.speed * dt
    this.player.y += move.y * this.stats.speed * dt
    this.player.x = clamp(this.player.x, ARENA.x + this.player.r, ARENA.x + ARENA.w - this.player.r)
    this.player.y = clamp(this.player.y, ARENA.y + this.player.r, ARENA.y + ARENA.h - this.player.r)

    if (this.input.wantsShoot() && this.fireTimer <= 0) {
      this.shoot()
      this.fireTimer = this.stats.fireCooldown
    }

    // Spawning
    if (this.enemiesRemainingToSpawn > 0) {
      this.spawnTimer -= dt
      if (this.spawnTimer <= 0) {
        this.spawnEnemy()
        this.enemiesRemainingToSpawn--
        this.spawnTimer = Math.max(0.18, 0.55 - this.room * 0.03)
      }
    }

    // Bullets
    for (const b of this.bullets) {
      b.x += b.vx * dt
      b.y += b.vy * dt
      b.life -= dt
    }
    this.bullets = this.bullets.filter(
      (b) =>
        b.life > 0 &&
        b.x > ARENA.x - 20 &&
        b.x < ARENA.x + ARENA.w + 20 &&
        b.y > ARENA.y - 20 &&
        b.y < ARENA.y + ARENA.h + 20,
    )

    // Enemies
    for (const e of this.enemies) {
      e.hitFlash = Math.max(0, e.hitFlash - dt)
      const dx = this.player.x - e.x
      const dy = this.player.y - e.y
      const d = Math.hypot(dx, dy) || 1
      e.vx = (dx / d) * e.speed
      e.vy = (dy / d) * e.speed
      e.x += e.vx * dt
      e.y += e.vy * dt
      e.x = clamp(e.x, ARENA.x + e.r, ARENA.x + ARENA.w - e.r)
      e.y = clamp(e.y, ARENA.y + e.r, ARENA.y + ARENA.h - e.r)

      if (this.invuln <= 0 && dist(e, this.player) < e.r + this.player.r - 2) {
        this.stats.hp -= ENEMY.contactDamage
        this.invuln = PLAYER.invulnTime
        this.burst(this.player.x, this.player.y, COLORS.hp, 10)
        if (this.stats.hp <= 0) {
          this.stats.hp = 0
          this.phase = 'game_over'
          this.burst(this.player.x, this.player.y, COLORS.amber, 24)
          return
        }
      }
    }

    // Bullet hits
    for (const b of this.bullets) {
      for (const e of this.enemies) {
        if (e.hp <= 0) continue
        if (dist(b, e) < b.r + e.r) {
          e.hp -= b.damage
          e.hitFlash = 0.1
          b.life = 0
          this.burst(b.x, b.y, COLORS.bullet, 4)
          if (e.hp <= 0) {
            this.burst(e.x, e.y, COLORS.enemyEye, 14)
          }
          break
        }
      }
    }
    this.enemies = this.enemies.filter((e) => e.hp > 0)

    this.updateParticles(dt)

    if (this.enemiesRemainingToSpawn <= 0 && this.enemies.length === 0) {
      this.phase = 'wave_clear'
      this.clearBanner = 1.1
      this.burst(W / 2, H / 2, COLORS.amber, 18)
    }
  }

  private shoot() {
    const dx = this.input.mouseX - this.player.x
    const dy = this.input.mouseY - this.player.y
    const d = Math.hypot(dx, dy) || 1
    const ux = dx / d
    const uy = dy / d
    this.spawnBullet(ux, uy)

    if (this.stats.splitChance > 0 && this.rng() < this.stats.splitChance) {
      const ang = Math.atan2(uy, ux)
      const spread = 0.28
      this.spawnBullet(Math.cos(ang + spread), Math.sin(ang + spread))
    }
  }

  private spawnBullet(ux: number, uy: number) {
    this.bullets.push({
      x: this.player.x + ux * 14,
      y: this.player.y + uy * 14,
      vx: ux * this.stats.bulletSpeed,
      vy: uy * this.stats.bulletSpeed,
      r: 4,
      damage: this.stats.bulletDamage,
      life: 1.4,
    })
  }

  private burst(x: number, y: number, color: string, n: number) {
    for (let i = 0; i < n; i++) {
      const a = this.rng() * Math.PI * 2
      const s = 40 + this.rng() * 120
      this.particles.push({
        x,
        y,
        vx: Math.cos(a) * s,
        vy: Math.sin(a) * s,
        life: 0.25 + this.rng() * 0.35,
        maxLife: 0.5,
        color,
        size: 2 + this.rng() * 3,
      })
    }
  }

  private updateParticles(dt: number) {
    for (const p of this.particles) {
      p.x += p.vx * dt
      p.y += p.vy * dt
      p.vx *= 0.92
      p.vy *= 0.92
      p.life -= dt
    }
    this.particles = this.particles.filter((p) => p.life > 0)
  }

  private draftCardRects() {
    const cardW = 200
    const cardH = 150
    const gap = 24
    const total = cardW * 3 + gap * 2
    const startX = (W - total) / 2
    const y = H / 2 - cardH / 2 + 20
    return [0, 1, 2].map((i) => ({
      x: startX + i * (cardW + gap),
      y,
      w: cardW,
      h: cardH,
      i,
    }))
  }

  private updateDraftHover() {
    const mx = this.input.mouseX
    const my = this.input.mouseY
    this.draftHover = -1
    for (const r of this.draftCardRects()) {
      if (mx >= r.x && mx <= r.x + r.w && my >= r.y && my <= r.y + r.h) {
        this.draftHover = r.i
      }
    }
    if (this.input.pressed('1')) this.draftHover = 0
    if (this.input.pressed('2')) this.draftHover = 1
    if (this.input.pressed('3')) this.draftHover = 2
  }

  private draftClickArmed = false
  private handleDraftSelect() {
    const choose = (index: number) => {
      const relic = this.draftOptions[index]
      if (!relic) return
      applyRelic(this.stats, relic.id)
      this.relicsOwned.push(relic.name)
      this.room += 1
      this.beginRoom()
      this.phase = 'playing'
    }

    if (this.input.pressed('1')) choose(0)
    if (this.input.pressed('2')) choose(1)
    if (this.input.pressed('3')) choose(2)

    if (this.input.mouseDown) this.draftClickArmed = true
    if (this.draftClickArmed && !this.input.mouseDown) {
      this.draftClickArmed = false
      if (this.draftHover >= 0) choose(this.draftHover)
    }
  }

  // —— Drawing ——

  private draw() {
    const ctx = this.ctx
    ctx.imageSmoothingEnabled = false
    ctx.fillStyle = COLORS.bgDeep
    ctx.fillRect(0, 0, W, H)

    if (this.phase === 'title') {
      this.drawTitle()
      return
    }

    this.drawArena()
    this.drawDoor()
    this.drawEntities()
    this.drawParticles()
    this.drawHud()

    if (this.phase === 'wave_clear') this.drawBanner('VAULT CLEARED')
    if (this.phase === 'relic_draft') this.drawDraft()
    if (this.phase === 'paused') this.drawBanner('PAUSED')
    if (this.phase === 'game_over') this.drawGameOver()
  }

  private drawTitle() {
    const ctx = this.ctx
    this.drawArena()

    ctx.fillStyle = 'rgba(6, 16, 20, 0.72)'
    ctx.fillRect(0, 0, W, H)

    ctx.fillStyle = COLORS.wallHi
    ctx.fillRect(W / 2 - 120, 110, 240, 12)
    ctx.fillStyle = COLORS.amber
    ctx.fillRect(W / 2 - 18, 104, 36, 24)

    ctx.fillStyle = COLORS.text
    ctx.font = 'bold 64px monospace'
    ctx.textAlign = 'center'
    ctx.fillText('VAULTBOUND', W / 2, 200)

    ctx.fillStyle = COLORS.amber
    ctx.font = '18px monospace'
    ctx.fillText('Survive the vault. Claim the relic. Open the next door.', W / 2, 240)

    ctx.fillStyle = COLORS.muted
    ctx.font = '16px monospace'
    ctx.fillText('Latchforge Games', W / 2, 275)

    ctx.fillStyle = COLORS.text
    ctx.font = '20px monospace'
    ctx.fillText('Click / Enter / Space — Start Run', W / 2, 360)

    ctx.fillStyle = COLORS.muted
    ctx.font = '14px monospace'
    ctx.fillText('WASD move · Mouse aim · Click or Space shoot', W / 2, 395)
    ctx.fillText('Clear the wave. Draft a relic. Descend.', W / 2, 420)
  }

  private drawArena() {
    const ctx = this.ctx
    // outer wall
    ctx.fillStyle = COLORS.wall
    ctx.fillRect(24, 24, W - 48, H - 48)
    ctx.fillStyle = COLORS.wallHi
    ctx.fillRect(32, 32, W - 64, 8)
    ctx.fillRect(32, H - 40, W - 64, 8)

    // floor
    ctx.fillStyle = COLORS.floor
    ctx.fillRect(ARENA.x, ARENA.y, ARENA.w, ARENA.h)
    ctx.fillStyle = COLORS.floorAlt
    for (const p of this.floorPattern) {
      ctx.fillRect(p.x, p.y, 12, 12)
    }

    // corner latches
    ctx.fillStyle = COLORS.amber
    const c = 8
    ctx.fillRect(ARENA.x, ARENA.y, c, c)
    ctx.fillRect(ARENA.x + ARENA.w - c, ARENA.y, c, c)
    ctx.fillRect(ARENA.x, ARENA.y + ARENA.h - c, c, c)
    ctx.fillRect(ARENA.x + ARENA.w - c, ARENA.y + ARENA.h - c, c, c)
  }

  private drawDoor() {
    const ctx = this.ctx
    const open = this.phase === 'wave_clear' || this.phase === 'relic_draft'
    const x = W / 2 - 28
    const y = ARENA.y - 6
    ctx.fillStyle = open ? COLORS.door : '#244850'
    ctx.fillRect(x, y, 56, 14)
    ctx.fillStyle = open ? '#fff3c4' : '#1a3036'
    ctx.fillRect(x + 22, y + 3, 12, 8)
  }

  private drawEntities() {
    const ctx = this.ctx

    for (const b of this.bullets) {
      ctx.fillStyle = COLORS.bullet
      ctx.fillRect(b.x - b.r, b.y - b.r, b.r * 2, b.r * 2)
    }

    for (const e of this.enemies) {
      ctx.fillStyle = e.hitFlash > 0 ? '#f0c0c8' : COLORS.enemy
      ctx.fillRect(e.x - e.r, e.y - e.r, e.r * 2, e.r * 2)
      ctx.fillStyle = COLORS.enemyEye
      ctx.fillRect(e.x - 4, e.y - 3, 3, 3)
      ctx.fillRect(e.x + 1, e.y - 3, 3, 3)
      // tiny hp pip
      const ratio = e.hp / e.maxHp
      ctx.fillStyle = COLORS.hpEmpty
      ctx.fillRect(e.x - 8, e.y - e.r - 6, 16, 3)
      ctx.fillStyle = COLORS.hp
      ctx.fillRect(e.x - 8, e.y - e.r - 6, 16 * ratio, 3)
    }

    // player
    const blink = this.invuln > 0 && Math.floor(this.invuln * 20) % 2 === 0
    if (!blink) {
      ctx.fillStyle = COLORS.player
      ctx.fillRect(this.player.x - this.player.r, this.player.y - this.player.r, this.player.r * 2, this.player.r * 2)
      ctx.fillStyle = COLORS.playerAccent
      ctx.fillRect(this.player.x - 4, this.player.y - 4, 8, 8)
      // aim notch
      const dx = this.input.mouseX - this.player.x
      const dy = this.input.mouseY - this.player.y
      const d = Math.hypot(dx, dy) || 1
      ctx.fillStyle = COLORS.amber
      ctx.fillRect(this.player.x + (dx / d) * 14 - 2, this.player.y + (dy / d) * 14 - 2, 4, 4)
    }
  }

  private drawParticles() {
    const ctx = this.ctx
    for (const p of this.particles) {
      ctx.globalAlpha = clamp(p.life / p.maxLife, 0, 1)
      ctx.fillStyle = p.color
      ctx.fillRect(p.x, p.y, p.size, p.size)
    }
    ctx.globalAlpha = 1
  }

  private drawHud() {
    const ctx = this.ctx
    // HP hearts
    for (let i = 0; i < this.stats.maxHp; i++) {
      ctx.fillStyle = i < this.stats.hp ? COLORS.hp : COLORS.hpEmpty
      ctx.fillRect(56 + i * 18, 14, 14, 12)
    }

    ctx.fillStyle = COLORS.text
    ctx.font = '14px monospace'
    ctx.textAlign = 'left'
    ctx.fillText(`ROOM ${this.room}`, 56, H - 18)
    ctx.textAlign = 'right'
    const alive = this.enemies.length + this.enemiesRemainingToSpawn
    ctx.fillText(this.phase === 'playing' ? `WAVE ${alive}` : 'WAVE CLEAR', W - 56, H - 18)

    if (this.relicsOwned.length) {
      ctx.textAlign = 'right'
      ctx.fillStyle = COLORS.muted
      ctx.font = '12px monospace'
      ctx.fillText(this.relicsOwned.slice(-3).join(' · '), W - 56, 22)
    }
  }

  private drawBanner(text: string) {
    const ctx = this.ctx
    ctx.fillStyle = 'rgba(6, 16, 20, 0.55)'
    ctx.fillRect(0, H / 2 - 40, W, 80)
    ctx.fillStyle = COLORS.amber
    ctx.font = 'bold 36px monospace'
    ctx.textAlign = 'center'
    ctx.fillText(text, W / 2, H / 2 + 12)
  }

  private drawDraft() {
    const ctx = this.ctx
    ctx.fillStyle = 'rgba(6, 16, 20, 0.78)'
    ctx.fillRect(0, 0, W, H)

    ctx.fillStyle = COLORS.text
    ctx.font = 'bold 28px monospace'
    ctx.textAlign = 'center'
    ctx.fillText('CLAIM A RELIC', W / 2, 120)
    ctx.fillStyle = COLORS.muted
    ctx.font = '14px monospace'
    ctx.fillText('Click a card or press 1 / 2 / 3', W / 2, 148)

    const rects = this.draftCardRects()
    rects.forEach((r, i) => {
      const relic = this.draftOptions[i]
      const hover = this.draftHover === i
      ctx.fillStyle = hover ? '#1a3c45' : COLORS.panel
      ctx.fillRect(r.x, r.y, r.w, r.h)
      ctx.strokeStyle = hover ? COLORS.amber : COLORS.wallHi
      ctx.lineWidth = 3
      ctx.strokeRect(r.x + 1.5, r.y + 1.5, r.w - 3, r.h - 3)

      ctx.fillStyle = relic.color
      ctx.fillRect(r.x + r.w / 2 - 16, r.y + 24, 32, 32)

      ctx.fillStyle = COLORS.text
      ctx.font = 'bold 16px monospace'
      ctx.fillText(relic.name, r.x + r.w / 2, r.y + 84)
      ctx.fillStyle = COLORS.muted
      ctx.font = '12px monospace'
      this.wrapText(relic.blurb, r.x + r.w / 2, r.y + 108, r.w - 24, 14)
      ctx.fillStyle = COLORS.amber
      ctx.font = '12px monospace'
      ctx.fillText(`[${i + 1}]`, r.x + r.w / 2, r.y + r.h - 16)
    })
  }

  private wrapText(text: string, x: number, y: number, maxWidth: number, lineH: number) {
    const ctx = this.ctx
    const words = text.split(' ')
    let line = ''
    let yy = y
    for (const w of words) {
      const test = line ? `${line} ${w}` : w
      if (ctx.measureText(test).width > maxWidth) {
        ctx.fillText(line, x, yy)
        line = w
        yy += lineH
      } else {
        line = test
      }
    }
    if (line) ctx.fillText(line, x, yy)
  }

  private drawGameOver() {
    const ctx = this.ctx
    ctx.fillStyle = 'rgba(6, 16, 20, 0.8)'
    ctx.fillRect(0, 0, W, H)
    ctx.fillStyle = COLORS.hp
    ctx.font = 'bold 48px monospace'
    ctx.textAlign = 'center'
    ctx.fillText('SEALED', W / 2, H / 2 - 30)
    ctx.fillStyle = COLORS.text
    ctx.font = '18px monospace'
    ctx.fillText(`Reached Room ${this.room}`, W / 2, H / 2 + 10)
    ctx.fillStyle = COLORS.amber
    ctx.font = '20px monospace'
    ctx.fillText('Click / R / Enter — Restart', W / 2, H / 2 + 55)
  }
}
