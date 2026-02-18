import { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { Button } from './Button';
import { cn } from '../../lib/utils';

export function Dialog({ isOpen, onClose, children }) {
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isOpen]);

  if (!isOpen) return null;

  return createPortal(
    <div className={cn('fixed inset-0 z-50 flex items-center justify-center')}>
      <div className="fixed inset-0 bg-black/50 backdrop-blur-sm" onClick={onClose} />
      <div className="relative z-50 w-full max-w-lg p-6 bg-background rounded-lg shadow-lg max-h-[90vh] overflow-y-auto">
        {children}
      </div>
    </div>,
    document.body
  );
}

export function DialogHeader({ children }) {
  return (
    <div className="mb-4">
      {children}
    </div>
  );
}

export function DialogTitle({ children }) {
  return (
    <h2 className="text-2xl font-semibold">{children}</h2>
  );
}

export function DialogContent({ children }) {
  return (
    <div className="py-4">
      {children}
    </div>
  );
}

export function DialogFooter({ children }) {
  return (
    <div className="flex justify-end gap-3 mt-6 pt-4 border-t">
      {children}
    </div>
  );
}
