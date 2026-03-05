import type { CSSProperties, DetailedHTMLProps, HTMLAttributes } from 'react'

type ModelViewerProps = DetailedHTMLProps<
  HTMLAttributes<HTMLElement> & {
    src?: string
    alt?: string
    'auto-rotate'?: boolean | string
    'camera-controls'?: boolean | string
    ar?: boolean | string
    'ar-modes'?: string
    'shadow-intensity'?: string
    exposure?: string
    style?: CSSProperties
    poster?: string
  },
  HTMLElement
>

declare module 'react' {
  namespace JSX {
    interface IntrinsicElements {
      'model-viewer': ModelViewerProps
    }
  }
}

declare module 'react/jsx-runtime' {
  namespace JSX {
    interface IntrinsicElements {
      'model-viewer': ModelViewerProps
    }
  }
}
