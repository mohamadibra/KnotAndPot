'use client'

import { useEffect, useRef } from 'react'

// Extend JSX to support model-viewer web component
declare global {
  namespace JSX {
    interface IntrinsicElements {
      'model-viewer': React.DetailedHTMLProps<
        React.HTMLAttributes<HTMLElement> & {
          src?: string
          alt?: string
          'auto-rotate'?: boolean | string
          'camera-controls'?: boolean | string
          ar?: boolean | string
          'ar-modes'?: string
          'shadow-intensity'?: string
          exposure?: string
          style?: React.CSSProperties
          poster?: string
        },
        HTMLElement
      >
    }
  }
}

interface ModelViewerProps {
  src: string
  alt: string
  poster?: string
}

export function ModelViewer({ src, alt, poster }: ModelViewerProps) {
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    // Load model-viewer script if not already loaded
    if (!document.querySelector('script[src*="model-viewer"]')) {
      const script = document.createElement('script')
      script.type = 'module'
      script.src = 'https://ajax.googleapis.com/ajax/libs/model-viewer/3.4.0/model-viewer.min.js'
      document.head.appendChild(script)
    }
  }, [])

  return (
    <div ref={containerRef} className="w-full rounded-2xl overflow-hidden bg-cream-dark">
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
          aria-label="View in AR"
        >
          View in AR
        </button>
      </model-viewer>
    </div>
  )
}
