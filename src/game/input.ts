export class Input {
  readonly keys = new Set<string>()
  mouseX = 0
  mouseY = 0
  mouseDown = false
  private justPressed = new Set<string>()

  attach(canvas: HTMLCanvasElement) {
    window.addEventListener('keydown', (e) => {
      const k = e.key.toLowerCase()
      if ([' ', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(k) || k === ' ') {
        e.preventDefault()
      }
      if (!this.keys.has(k)) this.justPressed.add(k)
      this.keys.add(k)
    })
    window.addEventListener('keyup', (e) => {
      this.keys.delete(e.key.toLowerCase())
    })
    canvas.addEventListener('mousemove', (e) => {
      const rect = canvas.getBoundingClientRect()
      const sx = canvas.width / rect.width
      const sy = canvas.height / rect.height
      this.mouseX = (e.clientX - rect.left) * sx
      this.mouseY = (e.clientY - rect.top) * sy
    })
    canvas.addEventListener('mousedown', (e) => {
      if (e.button === 0) this.mouseDown = true
    })
    window.addEventListener('mouseup', (e) => {
      if (e.button === 0) this.mouseDown = false
    })
    canvas.addEventListener('contextmenu', (e) => e.preventDefault())
  }

  endFrame() {
    this.justPressed.clear()
  }

  pressed(key: string) {
    return this.justPressed.has(key.toLowerCase())
  }

  down(key: string) {
    return this.keys.has(key.toLowerCase())
  }

  moveVector() {
    let x = 0
    let y = 0
    if (this.down('w') || this.down('arrowup')) y -= 1
    if (this.down('s') || this.down('arrowdown')) y += 1
    if (this.down('a') || this.down('arrowleft')) x -= 1
    if (this.down('d') || this.down('arrowright')) x += 1
    const len = Math.hypot(x, y)
    if (len > 0) {
      x /= len
      y /= len
    }
    return { x, y }
  }

  wantsShoot() {
    return this.mouseDown || this.down(' ')
  }
}
