import { useState } from 'react'
import { Check, LoaderCircle, LogOut } from 'lucide-react'
import { WorkshopLogin } from '@/components/ui/workshop-login'
import { LoginForm, NewPasswordForm, RecoveryRequestForm } from './auth-forms'
import { useWorkshopAuth } from './use-workshop-auth'

export function AuthPage() {
  const [isRequestingReset, setIsRequestingReset] = useState(false)
  const [isSigningOut, setIsSigningOut] = useState(false)
  const [signOutError, setSignOutError] = useState('')
  const auth = useWorkshopAuth()


  async function handleSignOut() {
    setSignOutError('')
    setIsSigningOut(true)
    try { await auth.signOut() }
    catch (error)
    { setSignOutError(error instanceof Error ? error.message : 'No pudimos cerrar la sesión. Inténtalo de nuevo.') }
    finally { setIsSigningOut(false) }
  }
  let content
  if (auth.isInitializing) {
    content = <div className="loading-message" role="status">
      <LoaderCircle className="animate-spin" size={20} aria-hidden="true" />Verificando tu sesión…</div>
  } else if (auth.isRecovering) {
    content = <NewPasswordForm onSubmit={auth.updatePassword} onCancel={auth.signOut} />
  } else if (auth.user) {
    content = <>
      <div className="success-icon">
        <Check size={24} aria-hidden="true" />
      </div>
      <h1 className="auth-heading">Ya estás dentro</h1>
      <p className="auth-description" role="status">Has iniciado sesión en el sistema del taller.</p>
      <p className="session-email">{auth.user.email}</p>
      {signOutError ? <p role="alert" className="form-alert mb-4">{signOutError}</p> : null}
      <button type="button" className="primary-button" onClick={handleSignOut} disabled={isSigningOut}>
        {isSigningOut ? <LoaderCircle size={16} className="animate-spin" aria-hidden="true" /> : <LogOut size={16} aria-hidden="true" />}
        {isSigningOut ? 'Cerrando sesión…' : 'Cerrar sesión'}
      </button>
    </>
  } else if (isRequestingReset) {
    content = <RecoveryRequestForm onSubmit={auth.requestPasswordReset} onBack={() => setIsRequestingReset(false)} />
  } else {
    content = <LoginForm onSubmit={auth.signIn} onForgotPassword={() => setIsRequestingReset(true)} />
  }
  return <WorkshopLogin>{content}</WorkshopLogin>
}
