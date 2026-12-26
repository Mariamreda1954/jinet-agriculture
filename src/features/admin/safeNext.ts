export const ADMIN_HOME = '/admin/careers'

/** Where to go after login. Only our own admin pages, written plainly, are accepted. */
export function safeNext(value: string | null | undefined): string {
  if (!value || !URL.canParse(value, 'http://site')) return ADMIN_HOME
  const { origin, pathname, search } = new URL(value, 'http://site')
  const plain = origin === 'http://site' && `${pathname}${search}` === value && !pathname.includes('//')
  return plain && pathname.startsWith('/admin/') && pathname !== '/admin/login' ? value : ADMIN_HOME
}
