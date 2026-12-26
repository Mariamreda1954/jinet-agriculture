import Link from 'next/link'

export default function AdminNotFound() {
  return (
    <>
      <h1 className="mb-4 text-title text-green">Page not found</h1>
      <Link href="/admin/careers" className="font-semibold underline underline-offset-4">Back to careers</Link>
    </>
  )
}
