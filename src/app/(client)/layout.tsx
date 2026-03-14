import { Sidebar } from '@/components/layout/Sidebar'

export default function ClientLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div className="flex h-screen overflow-hidden bg-zinc-50 dark:bg-zinc-950">
      <Sidebar role="client" />
      <main className="flex-1 overflow-y-auto bg-zinc-100 p-8 dark:bg-zinc-900">
        {children}
      </main>
    </div>
  )
}
