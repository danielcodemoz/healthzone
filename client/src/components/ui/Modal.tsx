import { motion, AnimatePresence } from 'framer-motion';
import { X } from 'lucide-react';
import { useId, useEffect, useRef, type ReactNode } from 'react';

interface Props {
  open: boolean;
  onClose: () => void;
  title?: string;
  children: ReactNode;
  size?: 'sm' | 'md' | 'lg';
}

const sizes = { sm: 'max-w-md', md: 'max-w-lg', lg: 'max-w-2xl' };

export default function Modal({ open, onClose, title, children, size = 'md' }: Props) {
  const label = useId();
  const panel = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const previous = document.activeElement;
    const body = document.body;
    const overflow = body.style.overflow;
    body.style.overflow = 'hidden';
    panel.current?.focus();
    return () => {
      body.style.overflow = overflow;
      if (previous instanceof HTMLElement) previous.focus();
    };
  }, [open]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 10 }}
            transition={{ duration: 0.2 }}
            ref={panel}
            tabIndex={-1} role="dialog" aria-modal="true"
            aria-labelledby={title ? label : undefined} aria-label={title ? undefined : 'Details'}
            className={`${sizes[size]} w-full glass-card p-4 sm:p-6 max-h-[90dvh] overflow-y-auto overscroll-contain`}
            onKeyDown={(event) => {
              if (event.defaultPrevented) return;
              if (event.key === 'Escape') { event.stopPropagation(); onClose(); return; }
              if (event.key !== 'Tab') return;
              const controls = Array.from(event.currentTarget.querySelectorAll<HTMLElement>(
                'button, a[href], input, select, textarea, [tabindex]'
              )).filter(el => el.tabIndex >= 0 && !el.matches(':disabled') && el.getClientRects().length);
              const index = controls.indexOf(document.activeElement as HTMLElement);
              if (!controls.length || index === -1 || (event.shiftKey ? index === 0 : index === controls.length - 1)) {
                event.preventDefault();
                controls[event.shiftKey ? controls.length - 1 : 0]?.focus();
              }
            }}
            onClick={(e) => e.stopPropagation()}
          >
            {title && (
              <div className="flex items-center justify-between mb-4">
                <h3 id={label} className="text-lg font-semibold">{title}</h3>
                <button type="button" onClick={onClose} className="p-2.5 rounded-lg hover:bg-surface-100 dark:hover:bg-surface-700" aria-label="Close">
                  <X size={20} />
                </button>
              </div>
            )}
            {children}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
