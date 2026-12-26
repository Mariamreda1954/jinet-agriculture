import { Brackets } from '@/brand/Brackets'
import { Arrow } from '@/components/ui/Arrow'
import { ButtonLink } from '@/components/ui/Button'

export function CtaBand({ title, text, href, label }: { title: string; text: string; href: string; label: string }) {
  return (
    <section className="bg-lime text-brown">
      <div className="wrap py-12 md:py-20">
        <Brackets tone="brown" className="grid items-end gap-8 py-8 md:grid-cols-[1fr_auto] md:py-12">
          <div>
            <h2 className="text-display">{title}</h2>
            <p className="mt-5 max-w-2xl text-lg">{text}</p>
          </div>
          <ButtonLink href={href}>{label}<Arrow /></ButtonLink>
        </Brackets>
      </div>
    </section>
  )
}
