import type { SupabaseClient } from '@supabase/supabase-js'
import { createAuthStorage, createMemoryStorage } from './auth-storage'

function getAvailableStorage(type: 'localStorage' | 'sessionStorage') {
  try {
    const storage = window[type]
    const probeKey = 'workshop.auth.storage-probe'
    storage.setItem(probeKey, '1')
    storage.removeItem(probeKey)
    return storage
  } catch {
    return createMemoryStorage()
  }
}

export const authStorage = createAuthStorage(getAvailableStorage('localStorage'), getAvailableStorage('sessionStorage'))
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL?.trim()
const supabaseKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY?.trim()

function checkConfiguration() {
  if (!supabaseUrl || !supabaseKey || !supabaseKey.startsWith('sb_publishable_')) return false
  try {
    const url = new URL(supabaseUrl)
    return url.protocol === 'https:' || (import.meta.env.DEV && ['localhost', '127.0.0.1'].includes(url.hostname))
  } catch {
    return false
  }
}

export const isSupabaseConfigured = checkConfiguration()
let clientPromise: Promise<SupabaseClient> | undefined

export async function getSupabaseClient() {
  if (!isSupabaseConfigured) return null
  clientPromise ??= import('@supabase/supabase-js').then(({ createClient }) => createClient(supabaseUrl!, supabaseKey!, {
    auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true, storage: authStorage },
  }))
  try {
    return await clientPromise
  } catch {
    clientPromise = undefined
    throw new Error('No pudimos cargar el servicio de acceso. Revisa tu conexión e inténtalo de nuevo.')
  }
}
