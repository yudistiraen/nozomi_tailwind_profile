import { useEffect, useState } from 'react'

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 50)
    window.addEventListener('scroll', onScroll)
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const scrollTo = (id) => {
    const el = document.getElementById(id)
    if (el) el.scrollIntoView({ behavior: 'smooth' })
  }

  return (
    <nav className={scrolled ? 'scrolled' : ''}>
      <a onClick={() => scrollTo('home')}>Home</a>
      <a onClick={() => scrollTo('about')}>About</a>
      <a onClick={() => scrollTo('gallery')}>Gallery</a>
      <a onClick={() => scrollTo('jobs')}>Jobs</a>
    </nav>
  )
}
