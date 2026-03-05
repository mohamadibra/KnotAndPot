'use client'

import { useEffect, useRef } from 'react'
import { useLanguage } from '@/contexts/LanguageContext'

interface ModelViewerProps {
  src: string
  alt: string
  poster?: string
}

export function ModelViewer({ src, alt, poster }: ModelViewerProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const { t } = useLanguage()

  useEffect(() => {
    if (!document.querySelector('script[src*="model-viewer"]')) {
      const script = document.createElement('script')
      script.type = 'module'
      script.src = 'https://ajax.googleapis.com/ajax/libs/model-viewer/3.4.0/model-viewer.min.js'
      document.head.appendChild(script)
    }
  }, [])

  return (
    <div ref={containerRef} className="w-full rounded-2xl overflow-hidden bg-cream-dark dark:bg-dark-surface">
      <model-viewer
        src={src}
        alt={alt}
        poster={poster}
        auto-rotate
        camera-controls
        ar
        ar-modes="webxr scene-viewer quick-look"
        shadow-intensity="1"
        exposure="0.8"
        style={{ width: '100%', height: '500px', backgroundColor: 'transparent' }}
      >
        <button
          slot="ar-button"
          className="absolute bottom-4 right-4 btn-primary text-sm"
          aria-label={t.product.viewInAr}
        >
          {t.product.viewInAr}
        </button>
      </model-viewer>
    </div>
  )
}
