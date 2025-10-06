'use client'

import { usePathname } from 'next/navigation'
import Navbar from './Navbar'

export default function LayoutWrapper({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()

  // Cek apakah route mengandung '/admin'
  const isAdminPage = pathname.startsWith('/admin')

  return (
    <>
      {!isAdminPage && <Navbar />}
      {children}
    </>
  )
}
