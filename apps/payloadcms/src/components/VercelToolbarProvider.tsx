import { VercelToolbar } from '@vercel/toolbar/next'
import type { ReactNode } from 'react'

export default function VercelToolbarProvider({
  children,
}: {
  children: ReactNode
}) {
  return (
    <>
      {children}
      {process.env.NODE_ENV === 'development' && <VercelToolbar />}
    </>
  )
}
