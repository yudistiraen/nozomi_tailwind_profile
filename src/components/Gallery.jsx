import { useState, useCallback, useEffect } from 'react'
import ScrollReveal from './ScrollReveal'

const images = [
  { src: '/Assets/ffxiv_dx11 2025-01-19 10-51-00.png', alt: 'Bubble Magic', caption: 'Exploring with my companion ✧ Bubble magic~', featured: true },
  { src: '/Assets/ffxiv_20062026_180804_596.png', alt: 'Cherry Blossom Fields', caption: 'Wings spread wide in the cherry blossoms 🌸' },
  { src: '/Assets/ffxiv_20062026_182800_283.png', alt: 'Flower Garden', caption: 'Strolling through the flower garden 🌺' },
  { src: '/Assets/2025-07-19_22-43-11-045_Wifi_TicketMidori2 - NoFrame.png', alt: 'Flower Garden', caption: 'Flying~ 🌺' },
]

export default function Gallery() {
  const [lightboxSrc, setLightboxSrc] = useState(null)

  const openLightbox = useCallback((src) => {
    setLightboxSrc(src)
    document.body.style.overflow = 'hidden'
  }, [])

  const closeLightbox = useCallback(() => {
    setLightboxSrc(null)
    document.body.style.overflow = ''
  }, [])

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape') closeLightbox()
    }
    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [closeLightbox])

  return (
    <>
      <section className="gallery" id="gallery">
        <ScrollReveal><h2 className="section-title">Gallery</h2></ScrollReveal>
        <ScrollReveal><div className="section-divider" /></ScrollReveal>

        <div className="gallery-grid">
          {images.map((img) => (
            <ScrollReveal key={img.src}>
              <div
                className={`gallery-item${img.featured ? ' featured' : ''}`}
                onClick={() => openLightbox(img.src)}
              >
                <img src={img.src} alt={img.alt} />
                <div className="caption">{img.caption}</div>
              </div>
            </ScrollReveal>
          ))}
        </div>
      </section>

      <div
        className={`lightbox${lightboxSrc ? ' active' : ''}`}
        onClick={closeLightbox}
      >
        <button className="lightbox-close" onClick={closeLightbox}>&#10005;</button>
        {lightboxSrc && <img src={lightboxSrc} alt="" />}
      </div>
    </>
  )
}
