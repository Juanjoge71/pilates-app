'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { cn } from '@/lib/utils'
import { LayoutDashboard, Users, Calendar, LogOut, Clock } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'

interface SidebarProps {
  role: 'admin' | 'client'
}

export function Sidebar({ role }: SidebarProps) {
  const pathname = usePathname()
  const router = useRouter()
  const supabase = createClient()

  const adminLinks = [
    { name: 'Dashboard', href: '/admin/dashboard', icon: LayoutDashboard },
    { name: 'Members', href: '/admin/members', icon: Users },
    { name: 'Class Types', href: '/admin/classes', icon: Calendar },
    { name: 'Schedules', href: '/admin/schedules', icon: Clock },
  ]

  const clientLinks = [
    { name: 'Calendar', href: '/client/calendar', icon: Calendar },
  ]

  const links = role === 'admin' ? adminLinks : clientLinks

  const handleLogout = async () => {
    await supabase.auth.signOut()
    router.push('/login')
  }

  return (
    <div className="flex h-screen flex-col bg-sidebar text-sidebar-foreground w-[280px] p-6 shrink-0 shadow-xl z-10 relative">
      <div className="flex items-center mb-10 mt-2 px-2">
        <div className="w-8 h-8 rounded-lg bg-sidebar-primary flex items-center justify-center mr-3 shadow-sm">
          <span className="text-sidebar-primary-foreground font-bold text-lg">H</span>
        </div>
        <h2 className="text-2xl font-bold tracking-tight text-white">Pilates Hub</h2>
      </div>
      <nav className="flex-1 space-y-2">
        {links.map((link) => {
          const Icon = link.icon
          const isActive = pathname.startsWith(link.href)
          return (
            <Link
              key={link.name}
              href={link.href}
              className={cn(
                'group flex items-center rounded-2xl px-4 py-3.5 text-sm font-medium transition-all duration-200',
                isActive
                  ? 'bg-sidebar-accent text-white shadow-sm'
                  : 'text-sidebar-foreground/70 hover:bg-sidebar-accent/50 hover:text-white'
              )}
            >
              <Icon className={cn("mr-4 h-5 w-5 flex-shrink-0", isActive ? "text-sidebar-primary" : "")} aria-hidden="true" />
              {link.name}
            </Link>
          )
        })}
      </nav>
      <div className="mt-auto space-y-6">
        {/* Promotional Box */}
        <div className="bg-sidebar-accent rounded-3xl p-5 relative overflow-hidden text-center mt-6">
          <div className="relative z-10">
            <h3 className="font-bold text-white text-base mb-2">Go PRO</h3>
            <p className="text-xs text-sidebar-foreground/80 mb-4 leading-relaxed">Upgrade to stay connected with your studio seamlessly.</p>
            <button className="bg-sidebar-primary text-sidebar-primary-foreground w-full text-xs font-bold py-2.5 rounded-full shadow-sm hover:opacity-90 transition-opacity">
              Upgrade Now
            </button>
          </div>
        </div>

        <button
          onClick={handleLogout}
          className="group w-full flex items-center justify-center rounded-2xl px-4 py-3 text-sm font-medium text-sidebar-foreground/70 hover:bg-sidebar-accent/50 hover:text-white transition-all duration-200"
        >
          <LogOut className="mr-3 h-5 w-5" />
          Log out
        </button>
      </div>
    </div>
  )
}
