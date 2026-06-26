import { useState, useRef, useCallback, useEffect } from 'react'
import { Link } from 'react-router-dom'
import './SpritesheetTool.css'

export default function SpritesheetTool() {
  const [videoLoaded, setVideoLoaded] = useState(false)
  const [frames, setFrames] = useState([])
  const [markIn, setMarkIn] = useState(null)
  const [markOut, setMarkOut] = useState(null)
  const [outputW, setOutputW] = useState(128)
  const [outputH, setOutputH] = useState(128)
  const [fps, setFps] = useState(30)
  const [lockAspect, setLockAspect] = useState(true)
  const [autoCapturing, setAutoCapturing] = useState(false)
  const [toast, setToast] = useState('')
  const [dragIndex, setDragIndex] = useState(null)

  const videoRef = useRef(null)
  const cropCanvasRef = useRef(null)
  const videoWrapperRef = useRef(null)
  const flashRef = useRef(null)
  const livePreviewRef = useRef(null)
  const spritesheetCanvasRef = useRef(null)
  const animPreviewRef = useRef(null)
  const animIntervalRef = useRef(null)
  const animFrameRef = useRef(0)
  const animSpeedRef = useRef(8)

  const cropRef = useRef({ x: 0, y: 0, w: 128, h: 128 })
  const scaleRef = useRef({ x: 1, y: 1 })
  const dragModeRef = useRef(null)
  const dragStartRef = useRef({ x: 0, y: 0 })
  const cropStartRef = useRef({ x: 0, y: 0, w: 0, h: 0 })

  const HANDLE_R = 7

  const showToast = useCallback((msg) => {
    setToast(msg)
    setTimeout(() => setToast(''), 2500)
  }, [])

  const clamp = (val, min, max) => Math.max(min, Math.min(max, val))

  // --- Setup display ---
  const setupDisplay = useCallback(() => {
    const video = videoRef.current
    const cropCanvas = cropCanvasRef.current
    const wrapper = videoWrapperRef.current
    if (!video || !cropCanvas || !wrapper) return

    const vw = video.videoWidth
    const vh = video.videoHeight
    const maxW = wrapper.clientWidth
    const maxH = 480
    const scale = Math.min(maxW / vw, maxH / vh, 1)
    const dw = Math.floor(vw * scale)
    const dh = Math.floor(vh * scale)

    video.style.width = dw + 'px'
    video.style.height = dh + 'px'
    cropCanvas.width = dw
    cropCanvas.height = dh
    cropCanvas.style.width = dw + 'px'
    cropCanvas.style.height = dh + 'px'
    scaleRef.current = { x: dw / vw, y: dh / vh }

    const cropSize = Math.min(vw, vh) * 0.4
    const ar = outputW / outputH
    let cw, ch
    if (ar >= 1) { cw = cropSize; ch = cropSize / ar }
    else { ch = cropSize; cw = cropSize * ar }
    cropRef.current = { x: (vw - cw) / 2, y: (vh - ch) / 2, w: cw, h: ch }

    drawOverlay()
  }, [outputW, outputH])

  // --- Overlay drawing ---
  const drawOverlay = useCallback(() => {
    const cropCanvas = cropCanvasRef.current
    if (!cropCanvas) return
    const cropCtx = cropCanvas.getContext('2d')
    const w = cropCanvas.width
    const h = cropCanvas.height
    const crop = cropRef.current
    const { x: sx, y: sy } = scaleRef.current
    const dc = { x: crop.x * sx, y: crop.y * sy, w: crop.w * sx, h: crop.h * sy }

    cropCtx.clearRect(0, 0, w, h)

    cropCtx.fillStyle = 'rgba(0, 0, 0, 0.45)'
    cropCtx.fillRect(0, 0, w, dc.y)
    cropCtx.fillRect(0, dc.y + dc.h, w, h - dc.y - dc.h)
    cropCtx.fillRect(0, dc.y, dc.x, dc.h)
    cropCtx.fillRect(dc.x + dc.w, dc.y, w - dc.x - dc.w, dc.h)

    cropCtx.strokeStyle = 'rgba(255, 255, 255, 0.85)'
    cropCtx.lineWidth = 2
    cropCtx.setLineDash([6, 4])
    cropCtx.strokeRect(dc.x, dc.y, dc.w, dc.h)
    cropCtx.setLineDash([])

    cropCtx.strokeStyle = 'rgba(255, 255, 255, 0.2)'
    cropCtx.lineWidth = 1
    for (let i = 1; i < 3; i++) {
      cropCtx.beginPath()
      cropCtx.moveTo(dc.x + dc.w * (i / 3), dc.y)
      cropCtx.lineTo(dc.x + dc.w * (i / 3), dc.y + dc.h)
      cropCtx.stroke()
      cropCtx.beginPath()
      cropCtx.moveTo(dc.x, dc.y + dc.h * (i / 3))
      cropCtx.lineTo(dc.x + dc.w, dc.y + dc.h * (i / 3))
      cropCtx.stroke()
    }

    const corners = [
      [dc.x, dc.y], [dc.x + dc.w, dc.y],
      [dc.x, dc.y + dc.h], [dc.x + dc.w, dc.y + dc.h],
    ]
    for (const [cx, cy] of corners) {
      cropCtx.beginPath()
      cropCtx.arc(cx, cy, HANDLE_R, 0, Math.PI * 2)
      cropCtx.fillStyle = '#8CC0EB'
      cropCtx.fill()
      cropCtx.strokeStyle = '#fff'
      cropCtx.lineWidth = 2
      cropCtx.stroke()
    }

    const label = `${Math.round(crop.w)} × ${Math.round(crop.h)}`
    cropCtx.font = '600 11px Quicksand, sans-serif'
    const tm = cropCtx.measureText(label)
    const lx = dc.x + (dc.w - tm.width) / 2 - 5
    const ly = dc.y - 14
    cropCtx.fillStyle = 'rgba(0, 0, 0, 0.6)'
    cropCtx.fillRect(lx, ly - 10, tm.width + 10, 18)
    cropCtx.fillStyle = '#fff'
    cropCtx.fillText(label, lx + 5, ly + 3)
  }, [])

  // --- Live preview ---
  const updateLivePreview = useCallback(() => {
    const liveCanvas = livePreviewRef.current
    const video = videoRef.current
    if (!liveCanvas || !video) return
    const ctx = liveCanvas.getContext('2d')
    liveCanvas.width = outputW
    liveCanvas.height = outputH
    ctx.clearRect(0, 0, outputW, outputH)
    const crop = cropRef.current
    try { ctx.drawImage(video, crop.x, crop.y, crop.w, crop.h, 0, 0, outputW, outputH) } catch {}
  }, [outputW, outputH])

  // --- Capture frame ---
  const captureFrame = useCallback(() => {
    const video = videoRef.current
    if (!video) return
    const crop = cropRef.current
    const canvas = document.createElement('canvas')
    canvas.width = outputW
    canvas.height = outputH
    const ctx = canvas.getContext('2d')
    ctx.drawImage(video, crop.x, crop.y, crop.w, crop.h, 0, 0, outputW, outputH)

    const flash = flashRef.current
    if (flash) {
      flash.classList.remove('active')
      void flash.offsetWidth
      flash.classList.add('active')
    }

    setFrames(prev => [...prev, { canvas, dataUrl: canvas.toDataURL('image/png') }])
  }, [outputW, outputH])

  // --- Video load ---
  const loadVideo = useCallback((file) => {
    const video = videoRef.current
    if (!video) return
    video.src = URL.createObjectURL(file)
    video.addEventListener('loadeddata', () => {
      setVideoLoaded(true)
      setTimeout(() => {
        setupDisplay()
        updateLivePreview()
        showToast('Video loaded — adjust crop and capture frames')
      }, 50)
    }, { once: true })
  }, [setupDisplay, updateLivePreview, showToast])

  // --- Upload handlers ---
  const handleFileSelect = useCallback((e) => {
    if (e.target.files[0]) loadVideo(e.target.files[0])
  }, [loadVideo])

  const handleDrop = useCallback((e) => {
    e.preventDefault()
    const file = e.dataTransfer.files[0]
    if (file && file.type.startsWith('video/')) loadVideo(file)
  }, [loadVideo])

  // --- Video controls ---
  const togglePlay = useCallback(() => {
    const video = videoRef.current
    if (!video) return
    if (video.paused) video.play()
    else video.pause()
  }, [])

  const stepFrame = useCallback((dir) => {
    const video = videoRef.current
    if (!video) return
    video.pause()
    video.currentTime = clamp(video.currentTime + dir / fps, 0, video.duration)
  }, [fps])

  // --- Crop interaction ---
  const hitTest = useCallback((px, py) => {
    const crop = cropRef.current
    const { x: sx, y: sy } = scaleRef.current
    const dc = { x: crop.x * sx, y: crop.y * sy, w: crop.w * sx, h: crop.h * sy }
    const corners = {
      tl: [dc.x, dc.y], tr: [dc.x + dc.w, dc.y],
      bl: [dc.x, dc.y + dc.h], br: [dc.x + dc.w, dc.y + dc.h],
    }
    for (const [name, [cx, cy]] of Object.entries(corners)) {
      if (Math.hypot(px - cx, py - cy) <= HANDLE_R + 4) return name
    }
    if (px >= dc.x && px <= dc.x + dc.w && py >= dc.y && py <= dc.y + dc.h) return 'move'
    return null
  }, [])

  useEffect(() => {
    const cropCanvas = cropCanvasRef.current
    if (!cropCanvas) return

    const onPointerDown = (e) => {
      const rect = cropCanvas.getBoundingClientRect()
      const px = e.clientX - rect.left
      const py = e.clientY - rect.top
      const mode = hitTest(px, py)
      if (!mode) return
      dragModeRef.current = mode
      dragStartRef.current = { x: px, y: py }
      cropStartRef.current = { ...cropRef.current }
      cropCanvas.setPointerCapture(e.pointerId)
    }

    const onPointerMove = (e) => {
      const rect = cropCanvas.getBoundingClientRect()
      const px = e.clientX - rect.left
      const py = e.clientY - rect.top

      const hit = hitTest(px, py)
      if (hit === 'tl' || hit === 'br') cropCanvas.style.cursor = 'nwse-resize'
      else if (hit === 'tr' || hit === 'bl') cropCanvas.style.cursor = 'nesw-resize'
      else if (hit === 'move') cropCanvas.style.cursor = 'move'
      else cropCanvas.style.cursor = 'crosshair'

      const mode = dragModeRef.current
      if (!mode) return

      const { x: sx, y: sy } = scaleRef.current
      const dx = (px - dragStartRef.current.x) / sx
      const dy = (py - dragStartRef.current.y) / sy
      const video = videoRef.current
      if (!video) return
      const vw = video.videoWidth
      const vh = video.videoHeight
      const cs = cropStartRef.current
      const ar = lockAspect ? (outputW / outputH) : null

      if (mode === 'move') {
        cropRef.current.x = clamp(cs.x + dx, 0, vw - cropRef.current.w)
        cropRef.current.y = clamp(cs.y + dy, 0, vh - cropRef.current.h)
      } else {
        let nx = cs.x, ny = cs.y, nw = cs.w, nh = cs.h
        if (mode === 'br') { nw = Math.max(20, cs.w + dx); nh = ar ? nw / ar : Math.max(20, cs.h + dy) }
        else if (mode === 'bl') { nw = Math.max(20, cs.w - dx); nh = ar ? nw / ar : Math.max(20, cs.h + dy); nx = cs.x + cs.w - nw }
        else if (mode === 'tr') { nw = Math.max(20, cs.w + dx); nh = ar ? nw / ar : Math.max(20, cs.h - dy); ny = cs.y + cs.h - nh }
        else if (mode === 'tl') { nw = Math.max(20, cs.w - dx); nh = ar ? nw / ar : Math.max(20, cs.h - dy); nx = cs.x + cs.w - nw; ny = cs.y + cs.h - nh }
        if (nx < 0) { nw += nx; nx = 0 }
        if (ny < 0) { nh += ny; ny = 0 }
        if (nx + nw > vw) nw = vw - nx
        if (ny + nh > vh) nh = vh - ny
        cropRef.current = { x: nx, y: ny, w: nw, h: nh }
      }
      drawOverlay()
      updateLivePreview()
    }

    const onPointerUp = () => { dragModeRef.current = null }

    cropCanvas.addEventListener('pointerdown', onPointerDown)
    cropCanvas.addEventListener('pointermove', onPointerMove)
    cropCanvas.addEventListener('pointerup', onPointerUp)

    return () => {
      cropCanvas.removeEventListener('pointerdown', onPointerDown)
      cropCanvas.removeEventListener('pointermove', onPointerMove)
      cropCanvas.removeEventListener('pointerup', onPointerUp)
    }
  }, [hitTest, drawOverlay, updateLivePreview, lockAspect, outputW, outputH])

  // --- Video time updates ---
  useEffect(() => {
    const video = videoRef.current
    if (!video) return
    const handler = () => updateLivePreview()
    video.addEventListener('timeupdate', handler)
    video.addEventListener('seeked', handler)
    return () => {
      video.removeEventListener('timeupdate', handler)
      video.removeEventListener('seeked', handler)
    }
  }, [updateLivePreview])

  // --- Live preview animation loop ---
  useEffect(() => {
    let raf
    function loop() {
      const video = videoRef.current
      if (video && !video.paused) updateLivePreview()
      raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(raf)
  }, [updateLivePreview])

  // --- Generate spritesheet ---
  useEffect(() => {
    if (frames.length === 0) {
      spritesheetCanvasRef.current = null
      return
    }
    const canvas = document.createElement('canvas')
    canvas.width = outputW * frames.length
    canvas.height = outputH
    const ctx = canvas.getContext('2d')
    frames.forEach((frame, i) => {
      ctx.drawImage(frame.canvas, 0, 0, frame.canvas.width, frame.canvas.height, i * outputW, 0, outputW, outputH)
    })
    spritesheetCanvasRef.current = canvas
  }, [frames, outputW, outputH])

  // --- Animation preview ---
  useEffect(() => {
    const canvas = animPreviewRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    canvas.width = outputW
    canvas.height = outputH

    if (animIntervalRef.current) clearInterval(animIntervalRef.current)
    animFrameRef.current = 0

    if (frames.length === 0) {
      ctx.clearRect(0, 0, outputW, outputH)
      return
    }

    animIntervalRef.current = setInterval(() => {
      animFrameRef.current = (animFrameRef.current + 1) % frames.length
      ctx.clearRect(0, 0, outputW, outputH)
      ctx.drawImage(frames[animFrameRef.current].canvas, 0, 0, outputW, outputH)
    }, 1000 / animSpeedRef.current)

    return () => { if (animIntervalRef.current) clearInterval(animIntervalRef.current) }
  }, [frames, outputW, outputH])

  // --- Keyboard shortcuts ---
  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'SELECT') return
      switch (e.key) {
        case ' ': e.preventDefault(); togglePlay(); break
        case 'ArrowLeft': e.preventDefault(); stepFrame(-1); break
        case 'ArrowRight': e.preventDefault(); stepFrame(1); break
        case 'c': case 'C': captureFrame(); break
      }
    }
    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [togglePlay, stepFrame, captureFrame])

  // --- Window resize ---
  useEffect(() => {
    const onResize = () => {
      const video = videoRef.current
      if (video && video.videoWidth > 0) setupDisplay()
    }
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [setupDisplay])

  // --- Auto capture ---
  const autoCapture = useCallback(async () => {
    if (markIn == null || markOut == null) {
      showToast('Mark start and end points first')
      return
    }
    const start = Math.min(markIn, markOut)
    const end = Math.max(markIn, markOut)
    const count = parseInt(document.getElementById('autoFrameCount')?.value) || 4

    if (end - start < 0.01) {
      showToast('Start and end marks are too close')
      return
    }

    setAutoCapturing(true)
    const video = videoRef.current
    const step = (end - start) / count

    for (let i = 0; i < count; i++) {
      video.currentTime = start + i * step
      await new Promise((resolve) => {
        video.addEventListener('seeked', resolve, { once: true })
      })
      captureFrame()
    }

    setAutoCapturing(false)
    showToast(`Captured ${count} frames`)
  }, [markIn, markOut, captureFrame, showToast])

  // --- Download ---
  const download = useCallback(() => {
    const canvas = spritesheetCanvasRef.current
    if (!canvas) return
    const link = document.createElement('a')
    link.download = 'spritesheet.png'
    link.href = canvas.toDataURL('image/png')
    link.click()
    showToast('Sprite sheet downloaded!')
  }, [showToast])

  // --- Frame reorder ---
  const handleFrameDrop = useCallback((fromIdx, toIdx) => {
    if (fromIdx === toIdx) return
    setFrames(prev => {
      const next = [...prev]
      const [item] = next.splice(fromIdx, 1)
      next.splice(toIdx, 0, item)
      return next
    })
  }, [])

  const formatTime = (t) => {
    const m = Math.floor(t / 60)
    const s = (t % 60).toFixed(2).padStart(5, '0')
    return `${m}:${s}`
  }

  const video = videoRef.current
  const currentFrame = video?.duration ? Math.floor(video.currentTime * fps) : 0
  const totalFrames = video?.duration ? Math.floor(video.duration * fps) : 0
  const timeStr = video ? `${Math.floor(video.currentTime / 60)}:${(video.currentTime % 60).toFixed(3).padStart(6, '0')}` : '0:00.000'

  return (
    <div className="spritesheet-tool-page">
      <header className="tool-header">
        <Link to="/" className="back-link">&larr; Back to Profile</Link>
        <h1>Sprite Sheet Generator</h1>
        <p>Upload a video, crop your character, and export a sprite sheet</p>
      </header>

      {!videoLoaded && (
        <div
          className="upload-zone"
          onClick={() => document.getElementById('videoInput')?.click()}
          onDragOver={(e) => { e.preventDefault(); e.currentTarget.classList.add('dragover') }}
          onDragLeave={(e) => e.currentTarget.classList.remove('dragover')}
          onDrop={handleDrop}
        >
          <span className="upload-icon">&#127916;</span>
          <h2>Drop your video here</h2>
          <p>or click to browse files</p>
          <input type="file" id="videoInput" accept="video/*" onChange={handleFileSelect} style={{ display: 'none' }} />
        </div>
      )}

      <div className={`editor ${videoLoaded ? '' : 'hidden'}`}>
        <div className="editor-main">
          <div className="video-area">
            <div className="video-wrapper" ref={videoWrapperRef}>
              <video ref={videoRef} muted playsInline />
              <canvas ref={cropCanvasRef} />
              <div className="capture-flash" ref={flashRef} />
            </div>

            <div className="video-controls">
              <div className="controls-row">
                <button className="btn-icon" onClick={() => stepFrame(-1)} title="Previous frame">&#9664;</button>
                <button className="btn-icon" onClick={togglePlay} title="Play / Pause">&#9654;</button>
                <button className="btn-icon" onClick={() => stepFrame(1)} title="Next frame">&#9654;</button>
                <span className="frame-info">{currentFrame} / {totalFrames}</span>
                <span className="time-info">{timeStr}</span>
              </div>
              <div className="seekbar-container">
                {markIn != null && markOut != null && video?.duration && (
                  <div
                    className="mark-range"
                    style={{
                      display: 'block',
                      left: (Math.min(markIn, markOut) / video.duration * 100) + '%',
                      width: ((Math.abs(markOut - markIn)) / video.duration * 100) + '%',
                    }}
                  />
                )}
                <input
                  type="range"
                  min="0"
                  max="1000"
                  step="0.1"
                  value={video?.duration ? (video.currentTime / video.duration) * 1000 : 0}
                  onChange={(e) => { if (video?.duration) video.currentTime = (e.target.value / 1000) * video.duration }}
                />
              </div>
            </div>

            <div className="auto-capture card">
              <h3>Auto Capture</h3>
              <div className="auto-row">
                <button className="btn-small" onClick={() => { setMarkIn(video?.currentTime ?? 0) }}>Mark Start</button>
                <span className="mark-label">{markIn != null ? formatTime(markIn) : '--:--'}</span>
                <button className="btn-small" onClick={() => { setMarkOut(video?.currentTime ?? 0) }}>Mark End</button>
                <span className="mark-label">{markOut != null ? formatTime(markOut) : '--:--'}</span>
              </div>
              <div className="auto-row">
                <label>Frames:</label>
                <input type="number" id="autoFrameCount" defaultValue="4" min="2" max="64" style={{ width: '55px' }} />
                <button className="btn-accent" onClick={autoCapture} disabled={autoCapturing}>
                  {autoCapturing ? 'Capturing...' : 'Auto Capture'}
                </button>
                <button className="btn-small" onClick={() => {
                  document.getElementById('videoInput')?.click()
                }}>Change Video</button>
              </div>
            </div>
          </div>

          <div className="controls-area">
            <div className="card">
              <h3>Settings</h3>
              <div className="setting-row">
                <label>Video FPS</label>
                <input type="number" value={fps} min="1" max="120" onChange={(e) => setFps(parseInt(e.target.value) || 30)} />
              </div>
              <div className="setting-row">
                <label>Output Size</label>
                <div className="size-inputs">
                  <input type="number" value={outputW} min="16" max="1024" onChange={(e) => {
                    const w = parseInt(e.target.value) || 128
                    setOutputW(w)
                    if (lockAspect) {
                      const crop = cropRef.current
                      const ar = crop.w / crop.h
                      setOutputH(Math.round(w / ar))
                    }
                  }} />
                  <span>&times;</span>
                  <input type="number" value={outputH} min="16" max="1024" onChange={(e) => {
                    const h = parseInt(e.target.value) || 128
                    setOutputH(h)
                    if (lockAspect) {
                      const crop = cropRef.current
                      const ar = crop.w / crop.h
                      setOutputW(Math.round(h * ar))
                    }
                  }} />
                </div>
              </div>
              <div className="setting-row">
                <label className="checkbox-row">
                  <input type="checkbox" checked={lockAspect} onChange={(e) => setLockAspect(e.target.checked)} />
                  Lock aspect ratio
                </label>
              </div>
              <button className="btn-primary" onClick={captureFrame}>Capture Frame &ensp;(C)</button>
            </div>

            <div className="card">
              <h3>Live Preview</h3>
              <div className="live-preview-wrap">
                <canvas ref={livePreviewRef} width={outputW} height={outputH} />
              </div>
            </div>
          </div>
        </div>

        <div className="frames-section card">
          <div className="frames-header">
            <h3>Captured Frames</h3>
            <span className="frame-count">{frames.length} frame{frames.length !== 1 ? 's' : ''}</span>
            <button className="btn-small btn-danger" onClick={() => { setFrames([]); showToast('All frames cleared') }}>Clear All</button>
          </div>
          <div className="frames-list">
            {frames.length === 0 ? (
              <div className="frames-empty">No frames captured yet</div>
            ) : (
              frames.map((frame, i) => (
                <div
                  key={i}
                  className={`frame-thumb${dragIndex === i ? ' dragging' : ''}`}
                  draggable
                  onDragStart={(e) => { e.dataTransfer.setData('text/plain', String(i)); setDragIndex(i) }}
                  onDragEnd={() => setDragIndex(null)}
                  onDragOver={(e) => { e.preventDefault(); e.currentTarget.classList.add('drag-over') }}
                  onDragLeave={(e) => e.currentTarget.classList.remove('drag-over')}
                  onDrop={(e) => {
                    e.preventDefault()
                    e.currentTarget.classList.remove('drag-over')
                    handleFrameDrop(parseInt(e.dataTransfer.getData('text/plain')), i)
                  }}
                >
                  <img src={frame.dataUrl} alt={`Frame ${i + 1}`} />
                  <span className="frame-label">#{i + 1}</span>
                  <button
                    className="frame-delete"
                    onClick={(e) => { e.stopPropagation(); setFrames(prev => prev.filter((_, idx) => idx !== i)) }}
                  >&#215;</button>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="output-section card">
          <div className="output-header">
            <h3>Sprite Sheet</h3>
            <button className="btn-primary" disabled={frames.length === 0} onClick={download} style={{ width: 'auto', padding: '0.5rem 1.5rem' }}>
              Download PNG
            </button>
          </div>
          <div className="output-content">
            <div>
              <div className="spritesheet-preview">
                {frames.length === 0 ? (
                  <span className="spritesheet-empty">Capture frames to generate sprite sheet</span>
                ) : (
                  <SpriteSheetDisplay frames={frames} outputW={outputW} outputH={outputH} />
                )}
              </div>
              {frames.length > 0 && (
                <div className="spritesheet-info">
                  {outputW * frames.length} &times; {outputH}px &mdash; {frames.length} frames @ {outputW}&times;{outputH} each
                </div>
              )}
            </div>
            <div className="anim-preview-area">
              <h4>Animation Preview</h4>
              <canvas ref={animPreviewRef} width={outputW} height={outputH} />
              <div className="anim-controls">
                <label>Speed:</label>
                <input
                  type="range"
                  min="1"
                  max="24"
                  defaultValue="8"
                  onChange={(e) => {
                    animSpeedRef.current = parseInt(e.target.value)
                  }}
                />
                <span>{animSpeedRef.current} fps</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className={`toast${toast ? ' show' : ''}`}>{toast}</div>
    </div>
  )
}

function SpriteSheetDisplay({ frames, outputW, outputH }) {
  const canvasRef = useRef(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas || frames.length === 0) return
    canvas.width = outputW * frames.length
    canvas.height = outputH
    const ctx = canvas.getContext('2d')
    frames.forEach((frame, i) => {
      ctx.drawImage(frame.canvas, 0, 0, frame.canvas.width, frame.canvas.height, i * outputW, 0, outputW, outputH)
    })
  }, [frames, outputW, outputH])

  return <canvas ref={canvasRef} style={{ maxHeight: '160px', imageRendering: 'pixelated' }} />
}
