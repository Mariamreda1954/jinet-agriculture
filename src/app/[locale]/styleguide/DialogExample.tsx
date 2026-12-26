'use client'
import { useState } from 'react'
import { Button } from '@/components/ui/Button'
import { Dialog } from '@/components/ui/Dialog'
import { Field } from '@/components/ui/Field'

export function DialogExample() {
  const [open, setOpen] = useState(false)
  return (
    <>
      <Button onClick={() => setOpen(true)}>Open dialog</Button>
      {open && <Dialog title="Example dialog" onClose={() => setOpen(false)}><Field label="Name" name="name" /></Dialog>}
    </>
  )
}
