import { useState, type ReactNode } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { ArrowLeft, ArrowRight, Check, LoaderCircle, LockKeyhole, Mail } from 'lucide-react'
import { GlassInput, PasswordInput } from '@/components/ui/glass-input'
import { authStorage } from '@/lib/supabase'
import { loginSchema, newPasswordSchema, recoverySchema, type LoginValues, type NewPasswordValues, type RecoveryValues } from './validation'

function SubmitButton({ isLoading, children }: { isLoading: boolean; children: ReactNode }) {
  return <button className="primary-button" type="submit" disabled={isLoading}>
    {isLoading ? <>
      <LoaderCircle size={17} className="animate-spin" aria-hidden="true" />
      <span>Un momento…</span></> : <>{children}<ArrowRight size={17} aria-hidden="true" /></>}
  </button>
}
function FormError({ message }: { message: string }) { return message ? <p className="form-alert" role="alert">{message}</p> : null }
function getErrorText(error: unknown) { return error instanceof Error ? error.message : 'No pudimos completar la solicitud. Inténtalo de nuevo.' }

export function LoginForm({ onSubmit, onForgotPassword }: { onSubmit: (values: LoginValues) => Promise<void>; onForgotPassword: () => void }) {
  const [serverError, setServerError] = useState('')
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<LoginValues>({ resolver: zodResolver(loginSchema), defaultValues: { email: '', password: '', rememberMe: authStorage.getRememberMe() }, mode: 'onTouched' })
  async function submit(values: LoginValues) {
    setServerError('')
    try { await onSubmit(values) } catch (error) { setServerError(getErrorText(error)) }
  }
  return <>
    <h1 className="auth-heading">Bienvenido de nuevo</h1>
    <p className="auth-description">Ingresa a tu cuenta para continuar con el taller.</p>
    <form className="auth-form" onSubmit={handleSubmit(submit)} noValidate aria-busy={isSubmitting}>
      <GlassInput label="Correo electrónico" type="email" autoComplete="username" inputMode="email" autoCapitalize="none" spellCheck={false} placeholder="nombre@taller.com" {...register('email')} error={errors.email?.message} trailing={<Mail size={16} className="input-decoration" aria-hidden="true" />} />
      <PasswordInput label="Contraseña" placeholder="Ingresa tu contraseña" autoComplete="current-password" {...register('password')} error={errors.password?.message} />
      <div className="form-options">
        <label className="remember-label">
          <input type="checkbox" {...register('rememberMe')} />Mantener sesión</label>
        <button type="button" className="text-button" onClick={onForgotPassword}>¿Olvidaste tu contraseña?</button></div>
      <FormError message={serverError} />
      <SubmitButton isLoading={isSubmitting}>Iniciar sesión</SubmitButton>
    </form>
    <div className="access-help"><p>¿Aún no tienes acceso?<strong>Solicita tu cuenta al administrador del taller.</strong></p></div>
    <p className="secure-note"><LockKeyhole size={12} aria-hidden="true" />Solo para personal autorizado</p>
  </>
}

export function RecoveryRequestForm({ onSubmit, onBack }: { onSubmit: (email: string) => Promise<void>; onBack: () => void }) {
  const [serverError, setServerError] = useState('')
  const [isSent, setIsSent] = useState(false)
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<RecoveryValues>({ resolver: zodResolver(recoverySchema), defaultValues: { email: '' }, mode: 'onTouched' })
  async function submit(values: RecoveryValues) {
    setServerError('')
    try { await onSubmit(values.email); setIsSent(true) } catch (error) { setServerError(getErrorText(error)) }
  }
  return <>
    {isSent ? <>
      <div className="success-icon"><Check size={24} aria-hidden="true" /></div>
      <h1 className="auth-heading">Revisa tu correo</h1>
      <p className="auth-description" role="status">Si el correo tiene una cuenta asociada, recibirás un enlace para cambiar tu contraseña. Revisa también la carpeta de spam.</p>
    </> : <>
      <h1 className="auth-heading">Recupera tu acceso</h1>
      <p className="auth-description">Escribe el correo de tu cuenta y te enviaremos un enlace para cambiar tu contraseña.</p>
      <form className="auth-form" onSubmit={handleSubmit(submit)} noValidate aria-busy={isSubmitting}>
          <GlassInput label="Correo electrónico" type="email" autoComplete="email" inputMode="email" autoCapitalize="none"
            spellCheck={false} placeholder="nombre@taller.com" {...register('email')} error={errors.email?.message} trailing={<Mail size={16} className="input-decoration" aria-hidden="true" />} />
        <FormError message={serverError} />
        <SubmitButton isLoading={isSubmitting}>Enviar enlace</SubmitButton>
      </form>
    </>}
    <button type="button" className="text-button back-button" onClick={onBack}><ArrowLeft size={15} aria-hidden="true" />Volver al inicio de sesión</button>
  </>
}

export function NewPasswordForm({ onSubmit, onCancel }: { onSubmit: (password: string) => Promise<void>; onCancel: () => Promise<void> }) {
  const [serverError, setServerError] = useState('')
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<NewPasswordValues>({ resolver: zodResolver(newPasswordSchema), defaultValues: { password: '', confirmPassword: '' }, mode: 'onTouched' })
  async function submit(values: NewPasswordValues) {
    setServerError('')
    try { await onSubmit(values.password) } catch (error) { setServerError(getErrorText(error)) }
  }
  return <>
    <h1 className="auth-heading">Crea tu nueva contraseña</h1>
    <p className="auth-description">Usa al menos 8 caracteres. Combina letras, números y símbolos.</p>
    <form className="auth-form" onSubmit={handleSubmit(submit)} noValidate aria-busy={isSubmitting}>
      <PasswordInput label="Nueva contraseña" placeholder="Al menos 8 caracteres" autoComplete="new-password" {...register('password')} error={errors.password?.message} />
      <PasswordInput label="Confirmar contraseña" placeholder="Repite tu nueva contraseña" autoComplete="new-password" {...register('confirmPassword')} error={errors.confirmPassword?.message} />
      <FormError message={serverError} />
      <SubmitButton isLoading={isSubmitting}>Guardar contraseña</SubmitButton>
    </form>
    <button type="button" className="text-button back-button" onClick={() => { void onCancel().catch((error: unknown) => setServerError(getErrorText(error))) }} disabled={isSubmitting}><ArrowLeft size={15} aria-hidden="true" />Volver al inicio de sesión</button>
  </>
}
