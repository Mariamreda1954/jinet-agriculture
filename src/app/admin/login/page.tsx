import type { Metadata } from 'next'
import Link from 'next/link'
import { Logo } from '@/brand/Logo'
import { DemoNotice } from '@/components/ui/DemoNotice'
import { LoginForm } from '@/features/admin/LoginForm'
import { safeNext } from '@/features/admin/safeNext'

export const metadata: Metadata = { title: 'Log in' }

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string | string[] }> }) {
  const { next } = await searchParams
  return (
    <main className="mx-auto flex min-h-screen max-w-md flex-col justify-center px-5 py-10">
      <Logo locale="en" tone="green" variant="full" className="mb-10 w-32" />
      <h1 className="mb-6 text-title text-green">Log in</h1>
      <DemoNotice className="mb-5 self-start" />
      <LoginForm next={safeNext(typeof next === 'string' ? next : null)} />
      <Link href="/en" prefetch={false} className="mt-6 inline-flex min-h-11 items-center self-start font-semibold text-green underline underline-offset-4">Back to the website</Link>
    </main>
  )
}
