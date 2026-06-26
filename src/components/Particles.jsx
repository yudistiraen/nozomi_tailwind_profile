import { useEffect, useRef } from 'react'

const COLORS = ['#FFF9D2', '#FFEBCC', '#BFDDF0', '#8CC0EB', '#ffffff']

export default function Particles() {
  const containerRef = useRef(null)

  useEffect(() => {
    const container = containerRef.current
    if (!container) return

    for (let i = 0; i < 30; i++) {
      const p = document.createElement('div')
      p.classList.add('particle')
      const size = Math.random() * 10 + 4
      p.style.width = size + 'px'
      p.style.height = size + 'px'
      p.style.left = Math.random() * 100 + '%'
      p.style.background = COLORS[Math.floor(Math.random() * COLORS.length)]
      p.style.animationDuration = (Math.random() * 15 + 12) + 's'
      p.style.animationDelay = (Math.random() * 20) + 's'
      container.appendChild(p)
    }

    return () => { container.innerHTML = '' }
  }, [])

  return <div className="particles" ref={containerRef} />
}
