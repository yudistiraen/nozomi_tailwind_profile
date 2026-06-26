import { useEffect, useRef } from 'react'

export default function ScrollReveal({ children, className, style }) {
  const ref = useRef(null)

  useEffect(() => {
    const el = ref.current
    if (!el) return

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible')
          }
        })
      },
      { threshold: 0.15 }
    )

    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  return (
    <div className={className ? `reveal ${className}` : 'reveal'} style={style} ref={ref}>
      {children}
    </div>
  )
}
