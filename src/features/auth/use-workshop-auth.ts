import { useEffect, useState } from 'react'
import type { Subscription, User } from '@supabase/supabase-js'
import { authStorage, getSupabaseClient, isSupabaseConfigured } from '@/lib/supabase'
import { getAuthErrorMessage } from '@/lib/auth-errors'
import type { LoginValues } from './validation'

const unavailableMessage = 'El acceso al taller aún no está habilitado. Comunícate con el administrador.'

export function useWorkshopAuth() {
  const [user, setUser] = useState<User | null>(null)
  const [isInitializing, setIsInitializing] = useState(isSupabaseConfigured)
  const [isRecovering, setIsRecovering] = useState(() => new URLSearchParams(window.location.hash.slice(1)).get('type') === 'recovery')

  useEffect(() => {
    if (!isSupabaseConfigured) return
    let active = true
    let subscription: Subscription | undefined

    void getSupabaseClient().then(async (client) => {
      if (!active || !client) return
      subscription = client.auth.onAuthStateChange((event, session) => {
        if (!active) return
        if (event === 'PASSWORD_RECOVERY') setIsRecovering(true)
        if (event === 'SIGNED_OUT') {
          setUser(null)
          setIsRecovering(false)
        }
        if (event === 'SIGNED_IN' || event === 'TOKEN_REFRESHED') setUser(session?.user ?? null)
      }).data.subscription
      const { data, error } = await client.auth.getUser()
      if (!active) return
      setUser(error ? null : data.user)
      setIsInitializing(false)
    }).catch(() => {
      if (active) setIsInitializing(false)
    })

    return () => {
      active = false
      subscription?.unsubscribe()
    }
  }, [])

  async function signIn(values: LoginValues) {
    const client = await getSupabaseClient()
    if (!client) throw new Error(unavailableMessage)
    authStorage.setRememberMe(values.rememberMe)
    const { data, error } = await client.auth.signInWithPassword({ email: values.email, password: values.password })
    if (error) throw new Error(getAuthErrorMessage(error))
    setUser(data.user)
  }

  async function requestPasswordReset(email: string) {
    const client = await getSupabaseClient()
    if (!client) throw new Error(unavailableMessage)
    const { error } = await client.auth.resetPasswordForEmail(email, { redirectTo: window.location.origin })
    if (error) throw new Error(getAuthErrorMessage(error))
  }

  async function updatePassword(password: string) {
    const client = await getSupabaseClient()
    if (!client) throw new Error(unavailableMessage)
    const { data, error } = await client.auth.updateUser({ password })
    if (error) throw new Error(getAuthErrorMessage(error))
    setUser(data.user)
    setIsRecovering(false)
  }

  async function signOut() {
    const client = await getSupabaseClient()
    if (client) {
      const { error } = await client.auth.signOut()
      if (error) throw new Error(getAuthErrorMessage(error))
    }
    setUser(null)
    setIsRecovering(false)
    window.history.replaceState(null, '', window.location.pathname)
  }

  return { user, isInitializing, isRecovering, signIn, requestPasswordReset, updatePassword, signOut }
}
