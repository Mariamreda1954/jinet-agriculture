'use client'
import { zodResolver } from '@hookform/resolvers/zod'
import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { Button } from '@/components/ui/Button'
import { Field } from '@/components/ui/Field'
import { Notice } from '@/components/ui/Notice'
import { ApiError, getApi, isSample } from '@/lib/api'
import { SAMPLE_LOGIN } from '@/lib/api/sample'
import { loginSchema } from '@/lib/api/schemas'
import { useErrorText } from '@/lib/useErrorText'

export function LoginForm({ next }: { next: string }) {
  const router = useRouter()
  const errorText = useErrorText()
  const [failure, setFailure] = useState<string>()
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm({
    resolver: zodResolver(loginSchema), defaultValues: { email: '', password: '' },
  })

  const submit = handleSubmit(async ({ email, password }) => {
    setFailure(undefined)
    try {
      await getApi().auth.login(email, password)
      router.replace(next)
    } catch (cause) {
      const error = cause instanceof ApiError ? cause : new ApiError('server')
      // One message for both cases, so nobody can find out which emails exist.
      setFailure(error.code === 'unauthorized' ? 'The email or password is not correct.' : errorText.api(error))
    }
  })

  return (
    <form onSubmit={submit} noValidate className="space-y-5">
      {failure && <Notice look="error">{failure}</Notice>}
      <Field label="Email" type="email" autoComplete="username" required error={errorText.field(errors.email?.message)} {...register('email')} />
      <Field label="Password" type="password" autoComplete="current-password" required error={errorText.field(errors.password?.message)} {...register('password')} />
      <Button type="submit" disabled={isSubmitting} className="w-full">Log in</Button>
      {isSample && <p className="text-sm text-brown">For the demo, use <strong>{SAMPLE_LOGIN.email}</strong> and <strong>{SAMPLE_LOGIN.password}</strong>.</p>}
    </form>
  )
}
