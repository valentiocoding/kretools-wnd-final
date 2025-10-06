// app/admin/layout.tsx
import { ReactNode } from "react"
import { redirect } from "next/navigation"
import { checkRole } from "@/utils/roles"
import AdminLayoutClient from "@/components/Layout"

export default async function AdminLayout({ children }: { children: ReactNode }) {
  const isAdmin = await checkRole("admin")

  if (!isAdmin) {
    redirect("/")
  }

  return <AdminLayoutClient>{children}</AdminLayoutClient>
}
