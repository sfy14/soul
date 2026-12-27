'use client'

import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { X } from 'lucide-react'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { cn } from '@/lib/utils'
import { withAlpha } from '@/lib/colors'

type OverlayProps = {
  open: boolean
  onClose: () => void
  label: string
  aura?: string
  className?: string
  children: ReactNode
}

/** Full-screen luminous backdrop + accessible dialog used by every reveal. */
export default function Overlay({
  open,
  onClose,
  label,
  aura = '#C4A6FF',
  className,
  children,
}: OverlayProps) {
  const reduced = useReducedMotion()
  const contentRef = useRef<HTMLDivElement>(null)
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  useEffect(() => {
    if (!open) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const focusTimer = window.setTimeout(() => {
      if (!contentRef.current?.contains(document.activeElement)) contentRef.current?.focus()
    }, 80)
    return () => {
      window.removeEventListener('keydown', onKey)
      document.body.style.overflow = previousOverflow
      window.clearTimeout(focusTimer)
    }
  }, [open, onClose])

  if (!mounted) return null

  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-50 overflow-y-auto overscroll-contain bg-midnight/80 backdrop-blur-md"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.3 }}
          onClick={onClose}
        >
          <div
            aria-hidden="true"
            className="pointer-events-none fixed inset-0"
            style={{
              background: `radial-gradient(60% 55% at 50% 46%, ${withAlpha(aura, 0.2)} 0%, transparent 70%)`,
            }}
          />
          <div className="relative flex min-h-full items-center justify-center p-4 py-16 sm:p-8">
            <motion.div
              ref={contentRef}
              tabIndex={-1}
              role="dialog"
              aria-modal="true"
              aria-label={label}
              onClick={(event) => event.stopPropagation()}
              initial={reduced ? { opacity: 0 } : { opacity: 0, y: 26, scale: 0.96, filter: 'blur(8px)' }}
              animate={{ opacity: 1, y: 0, scale: 1, filter: 'blur(0px)' }}
              exit={reduced ? { opacity: 0 } : { opacity: 0, y: 14, scale: 0.97, filter: 'blur(6px)' }}
              transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
              className={cn('relative w-full outline-none', className)}
            >
              {children}
            </motion.div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="fixed right-4 top-4 z-10 flex h-11 w-11 items-center justify-center rounded-full border border-starlight/25 bg-midnight/60 text-starlight backdrop-blur-md transition-colors hover:border-blush/70 hover:text-blush sm:right-6 sm:top-6"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  )
}
