'use client'

import { useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import {
  LayoutDashboard,
  Users,
  CreditCard,
  Tag,
  BarChart3,
  Receipt,
  LogOut,
  Menu,
  X,
} from 'lucide-react'
import { signOut } from '@/lib/auth'
import { BrutalistButton } from '@/components/ui/brutalist-button'

const navigation = [
  { name: 'Dashboard', href: '/admin', icon: LayoutDashboard },
  { name: 'Users', href: '/admin/users', icon: Users },
  { name: 'Plans', href: '/admin/plans', icon: CreditCard },
  { name: 'Pro Codes', href: '/admin/pro-codes', icon: Tag },
  { name: 'Usage', href: '/admin/usage', icon: BarChart3 },
  { name: 'Stripe', href: '/admin/stripe', icon: Receipt },
]

function NavItem({
  item,
  isActive,
  onClick,
}: {
  item: (typeof navigation)[0]
  isActive: boolean
  onClick?: () => void
}) {
  const Icon = item.icon
  return (
    <Link
      href={item.href}
      onClick={onClick}
      className={`group flex items-center gap-3 px-4 py-3 font-display font-bold text-sm uppercase tracking-wide
        border-3 transition-all duration-100
        ${isActive
          ? 'border-ink bg-primary text-ink shadow-[4px_4px_0_0_#000]'
          : 'border-ink bg-canvas text-ink hover:bg-primary hover:text-ink hover:shadow-[4px_4px_0_0_#000]'
        }`}
    >
      <Icon className="w-5 h-5 shrink-0" />
      {item.name}
    </Link>
  )
}

export default function AdminSidebar() {
  const pathname = usePathname()
  const [sidebarOpen, setSidebarOpen] = useState(false)

  const handleSignOut = async () => {
    await signOut()
  }

  const SidebarContent = () => (
    <div className="flex h-full flex-col bg-canvas border-r-3 border-ink">
      {/* Brand */}
      <div className="flex items-center px-6 h-[70px] border-b-3 border-ink shrink-0">
        <span className="font-display font-black text-xl uppercase tracking-widest text-ink">
          ATELIER
        </span>
         <span className="ml-2 text-xs font-display font-bold text-ink uppercase tracking-widest mt-0.5">
          Admin
        </span>
      </div>

      {/* Nav */}
      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
        {navigation.map((item) => (
          <NavItem
            key={item.name}
            item={item}
            isActive={
              item.href === '/admin'
                ? pathname === '/admin'
                : pathname.startsWith(item.href)
            }
            onClick={() => setSidebarOpen(false)}
          />
        ))}
      </nav>

      {/* Sign out */}
      <div className="border-t-3 border-ink p-4 shrink-0">
        <BrutalistButton
          variant="destructive"
          onClick={handleSignOut}
          className="w-full"
        >
          <LogOut className="w-5 h-5 shrink-0" />
          Sign Out
        </BrutalistButton>
      </div>
    </div>
  )

  return (
    <>
      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-ink lg:hidden"
          style={{ opacity: 0.6 }}
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Mobile drawer */}
      <div
        className={`fixed inset-y-0 left-0 z-50 w-64 transform transition-transform duration-200 ease-in-out lg:hidden
          ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}`}
      >
        <div className="relative h-full">
          <SidebarContent />
          <BrutalistButton
            variant="ghost"
            size="sm"
            onClick={() => setSidebarOpen(false)}
            className="absolute top-4 right-4"
            aria-label="Close sidebar"
          >
            <X className="w-5 h-5 text-ink" />
          </BrutalistButton>
        </div>
      </div>

      {/* Desktop fixed sidebar */}
      <div className="hidden lg:fixed lg:inset-y-0 lg:left-0 lg:z-50 lg:flex lg:w-64 lg:flex-col">
        <SidebarContent />
      </div>

      {/* Mobile top bar (menu trigger) */}
      <div className="sticky top-0 z-40 flex items-center h-[70px] gap-4 bg-canvas border-b-3 border-ink px-4 lg:hidden">
        <BrutalistButton
          variant="ghost"
          size="sm"
          onClick={() => setSidebarOpen(true)}
          aria-label="Open menu"
        >
          <Menu className="w-5 h-5 text-ink" />
        </BrutalistButton>
        <span className="font-display font-black text-lg uppercase tracking-widest text-ink">
          ATELIER
        </span>
      </div>
    </>
  )
}