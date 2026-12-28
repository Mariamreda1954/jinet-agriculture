'use client'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import type { ReactNode } from 'react'
import { Logo } from '@/brand/Logo'
import { DemoNotice } from '@/components/ui/DemoNotice'
import { getApi } from '@/lib/api'

const links = [['careers', 'Careers'], ['candidates', 'Candidates'], ['sections', 'Sections'], ['locations', 'Locations'], ['projects', 'Projects'], ['services', 'Services'], ['products', 'Products'], ['news', 'News']] as const

export function AdminShell({ children }: { children: ReactNode }) {
  const path = usePathname()
  const router = useRouter()

  async function logOut() {
    // Even if the server cannot be reached, the user expects to leave.
    await getApi().auth.logout().catch(() => {})
    router.replace('/admin/login')
  }

  return (
    <>
      <a href="#content" className="absolute start-4 top-2 z-50 -translate-y-24 bg-lime px-4 py-3 font-semibold text-green focus:translate-y-0">Skip to content</a>
      <header className="border-b border-greige bg-white">
        <div className="wrap flex flex-wrap items-center gap-x-8 gap-y-2 py-3">
          <Link href="/admin/careers"><Logo locale="en" tone="green" variant="wordmark" className="w-20" /></Link>
          <nav aria-label="Admin" className="order-last w-full md:order-none md:w-auto">
            <ul className="flex flex-wrap gap-x-6 font-semibold">
              {links.map(([slug, label]) => {
                const current = path === `/admin/${slug}` || path.startsWith(`/admin/${slug}/`)
                return (
                  <li key={slug}>
                    <Link href={`/admin/${slug}`} aria-current={current ? 'page' : undefined} className="inline-flex min-h-11 items-center decoration-2 underline-offset-8 hover:underline aria-[current]:text-green aria-[current]:underline">{label}</Link>
                  </li>
                )
              })}
            </ul>
          </nav>
          {/* In a new tab, so the work in the admin stays open. */}
          <a href="/en" target="_blank" className="ms-auto inline-flex min-h-11 items-center font-semibold underline-offset-4 hover:underline">View website<span className="sr-only"> (opens in a new tab)</span></a>
          <button type="button" onClick={logOut} className="min-h-11 font-semibold underline-offset-4 hover:underline">Log out</button>
        </div>
      </header>
      <main id="content" tabIndex={-1} className="wrap py-8 outline-none md:py-12">
        <div className="mb-6 empty:hidden"><DemoNotice /></div>
        {children}
      </main>
    </>
  )
}
