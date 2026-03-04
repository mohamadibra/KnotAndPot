'use client'

import { useEffect, useRef } from 'react'
import { cn } from '@/lib/utils'

interface ModalProps {
  isOpen: boolean
  onClose: () => void
  title?: string
  children: React.ReactNode
  className?: string
}

export function Modal({ isOpen, onClose, title, children, className }: ModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    if (isOpen) {
      dialog.showModal()
      document.body.style.overflow = 'hidden'
    } else {
      dialog.close()
      document.body.style.overflow = ''
    }
    return () => {
      document.body.style.overflow = ''
    }
  }, [isOpen])

  return (
    <dialog
      ref={dialogRef}
      className={cn(
        'backdrop:bg-brown/50 backdrop:backdrop-blur-sm p-0 rounded-2xl shadow-xl max-w-lg w-full mx-4',
        className
      )}
      onClose={onClose}
      onClick={(e) => {
        if (e.target === dialogRef.current) onClose()
      }}
    >
      <div className="bg-cream">
        {title && (
          <div className="flex items-center justify-between px-6 pt-6 pb-4 border-b border-cream-dark">
            <h2 className="text-xl font-serif text-brown">{title}</h2>
            <button
              onClick={onClose}
              className="p-1 rounded-lg text-brown/60 hover:text-brown hover:bg-cream-dark transition-colors"
              aria-label="Close modal"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        )}
        <div className="p-6">{children}</div>
      </div>
    </dialog>
  )
}
