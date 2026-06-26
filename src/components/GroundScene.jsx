import { useEffect, useRef } from 'react'

const IDLE_MESSAGES = [
  'zzZ~', '♪~', 'Hmm...', 'Lala~!', ':3', '✦', 'Kweh!', '*yawn*',
  'Popotoes!', '~♪♪', 'Hehe~',
]

const WALK_FRAMES = 6
const FRAME_MS = 120

export default function GroundScene() {
  const cloudLayerRef = useRef(null)
  const grassFrontRef = useRef(null)
  const spriteRef = useRef(null)
  const bubbleRef = useRef(null)
  const canvasRef = useRef(null)

  useEffect(() => {
    const cloudLayer = cloudLayerRef.current
    if (!cloudLayer) return

    for (let i = 0; i < 8; i++) {
      const img = document.createElement('img')
      img.src = '/Assets/cloud.png'
      img.className = 'cloud'
      const size = 60 + Math.random() * 80
      img.style.width = size + 'px'
      img.style.left = (Math.random() * 5600) + 'px'
      img.style.bottom = (20 + Math.random() * 100) + 'px'
      img.style.opacity = (0.55 + Math.random() * 0.4).toFixed(2)
      img.style.animationDuration = (5 + Math.random() * 4) + 's'
      img.style.animationDelay = (Math.random() * 5) + 's'
      if (Math.random() > 0.5) img.style.transform = 'scaleX(-1)'
      cloudLayer.appendChild(img)
    }

    return () => { cloudLayer.innerHTML = '' }
  }, [])

  useEffect(() => {
    const charCanvas = canvasRef.current
    if (!charCanvas) return

    const ctx = charCanvas.getContext('2d')
    const W = 100, H = 120
    const dpr = Math.min(window.devicePixelRatio || 1, 2)

    charCanvas.width = W * dpr
    charCanvas.height = H * dpr
    ctx.scale(dpr, dpr)

    let idleSrc, walkSrc, walkFW, walkFH
    let frame = 0, lastT = 0, rafId = null, ready = false

    function chromaKey(cvs) {
      const c = cvs.getContext('2d')
      const id = c.getImageData(0, 0, cvs.width, cvs.height)
      const d = id.data
      for (let i = 0; i < d.length; i += 4) {
        const r = d[i], g = d[i + 1], b = d[i + 2]
        if (!d[i + 3]) continue
        const gd = g - Math.max(r, b)
        if (gd > 30 && g > 80) {
          d[i + 3] = 0
        } else if (gd > 10 && g > 50) {
          d[i + 3] = Math.round(d[i + 3] * Math.max(0, 1 - (gd - 10) / 20))
          d[i + 1] = Math.round(g * 0.6 + r * 0.2 + b * 0.2)
        }
      }
      c.putImageData(id, 0, 0)
    }

    function proc(img) {
      const c = document.createElement('canvas')
      c.width = img.naturalWidth
      c.height = img.naturalHeight
      c.getContext('2d').drawImage(img, 0, 0)
      chromaKey(c)
      return c
    }

    function drawFit(src, sx, sy, sw, sh) {
      const a = sw / sh, ca = W / H
      let dw, dh, dx, dy
      if (a > ca) { dw = W; dh = dw / a; dx = 0; dy = H - dh }
      else { dh = H; dw = dh * a; dx = (W - dw) / 2; dy = 0 }
      ctx.clearRect(0, 0, W, H)
      ctx.drawImage(src, sx, sy, sw, sh, dx, dy, dw, dh)
    }

    window._spriteDrawIdle = function () {
      if (!ready) return
      if (rafId) { cancelAnimationFrame(rafId); rafId = null }
      drawFit(idleSrc, 0, 0, idleSrc.width, idleSrc.height)
    }

    window._spriteStartWalk = function () {
      if (!ready) return
      frame = 0; lastT = 0
      function tick(ts) {
        if (ts - lastT > FRAME_MS) {
          frame = (frame + 1) % WALK_FRAMES
          drawFit(walkSrc, frame * walkFW, 0, walkFW, walkFH)
          lastT = ts
        }
        rafId = requestAnimationFrame(tick)
      }
      if (rafId) cancelAnimationFrame(rafId)
      rafId = requestAnimationFrame(tick)
    }

    window._spriteStopWalk = function () {
      if (rafId) { cancelAnimationFrame(rafId); rafId = null }
    }

    let n = 0
    function done() {
      if (++n < 2) return
      idleSrc = proc(imgI)
      walkSrc = proc(imgW)
      walkFW = Math.floor(walkSrc.width / WALK_FRAMES)
      walkFH = walkSrc.height
      ready = true
      window._spriteDrawIdle()
    }

    const imgI = new Image(), imgW = new Image()
    imgI.onload = done; imgW.onload = done
    imgI.src = '/Assets/nozomi_idle.png'
    imgW.src = '/Assets/nozomi_walking.png'

    return () => {
      if (rafId) cancelAnimationFrame(rafId)
      delete window._spriteDrawIdle
      delete window._spriteStartWalk
      delete window._spriteStopWalk
    }
  }, [])

  useEffect(() => {
    const sprite = spriteRef.current
    const bubble = bubbleRef.current
    const cloudLayer = cloudLayerRef.current
    const grassFront = grassFrontRef.current
    if (!sprite || !bubble || !cloudLayer || !grassFront) return

    const speeds = { cloud: 0.3, grass: 1.0 }
    const worldTravel = 4800
    const charStart = -10
    const charEnd = 101

    let lastScroll = window.scrollY
    let scrollTimeout = null
    let idleBubbleTimeout = null
    let isWalking = false
    let currentDir = 1
    let ticking = false

    function setWalking(dir) {
      if (!isWalking || currentDir !== dir) {
        isWalking = true
        currentDir = dir
        sprite.classList.remove('idle')
        sprite.classList.add('walking')
        sprite.style.setProperty('--dir', dir)
        bubble.classList.remove('show')
        clearTimeout(idleBubbleTimeout)
        if (window._spriteStartWalk) window._spriteStartWalk()
      }
    }

    function setIdle() {
      if (isWalking) {
        isWalking = false
        sprite.classList.remove('walking')
        sprite.classList.add('idle')
        if (window._spriteStopWalk) window._spriteStopWalk()
        if (window._spriteDrawIdle) window._spriteDrawIdle()

        idleBubbleTimeout = setTimeout(() => {
          const msg = IDLE_MESSAGES[Math.floor(Math.random() * IDLE_MESSAGES.length)]
          bubble.textContent = msg
          bubble.classList.add('show')
          setTimeout(() => bubble.classList.remove('show'), 3000)
        }, 800)
      }
    }

    function updateWorld() {
      ticking = false
      const scrollY = window.scrollY
      const maxScroll = document.documentElement.scrollHeight - window.innerHeight
      if (maxScroll <= 0) return

      const progress = Math.min(scrollY / maxScroll, 1)
      sprite.style.left = (charStart + progress * (charEnd - charStart)) + '%'

      const move = progress * worldTravel
      cloudLayer.style.transform = 'translateX(' + -(move * speeds.cloud) + 'px)'
      grassFront.style.transform = 'translateX(' + -(move * speeds.grass) + 'px)'

      const dir = scrollY > lastScroll ? 1 : -1
      if (Math.abs(scrollY - lastScroll) > 2) {
        setWalking(dir)
      }

      lastScroll = scrollY
      clearTimeout(scrollTimeout)
      scrollTimeout = setTimeout(setIdle, 180)
    }

    function onScroll() {
      if (!ticking) {
        ticking = true
        requestAnimationFrame(updateWorld)
      }
    }

    window.addEventListener('scroll', onScroll, { passive: true })

    setIdle()
    updateWorld()
    const helloTimeout = setTimeout(() => {
      bubble.textContent = 'Hi there~! ✦'
      bubble.classList.add('show')
      setTimeout(() => bubble.classList.remove('show'), 3000)
    }, 2000)

    return () => {
      window.removeEventListener('scroll', onScroll)
      clearTimeout(scrollTimeout)
      clearTimeout(idleBubbleTimeout)
      clearTimeout(helloTimeout)
    }
  }, [])

  return (
    <div className="ground-scene" id="groundScene">
      <div className="ground-fade" />

      <div className="parallax-layer cloud-layer" ref={cloudLayerRef} />
      <div className="ground-floor" />
      <div className="parallax-layer grass-layer" ref={grassFrontRef} />

      <div className="char-sprite idle" ref={spriteRef} style={{ '--dir': 1 }}>
        <div className="char-bubble" ref={bubbleRef}>zzZ~</div>
        <canvas ref={canvasRef} className="char-canvas" />
        <div className="char-shadow" />
      </div>
    </div>
  )
}
