'use client'

import { Toaster } from 'sonner'

export default function ToastProvider() {
  return (
    <Toaster
      position="bottom-right"
      toastOptions={{
        classNames: {
          toast: 'brutalist-border brutalist-shadow !bg-canvas !text-ink !p-4 !font-body',
          title: '!font-bold !font-display',
          description: '!text-ink/70',
          actionButton: 'brutalist-button !h-8 !text-sm !px-3',
          cancelButton: 'brutalist-button brutalist-button-destructive !h-8 !text-sm !px-3',
          success: '!border-primary',
          error: '!border-secondary',
          warning: '!border-ink',
          info: '!border-ink',
        },
      }}
    />
  )
}