import assert from 'node:assert/strict'
import test from 'node:test'
import { createAuthStorage, createMemoryStorage } from '../src/lib/auth-storage.ts'
import { loginSchema, newPasswordSchema } from '../src/features/auth/validation.ts'
import { getAuthErrorMessage } from '../src/lib/auth-errors.ts'

test('unchecked persistence keeps the auth token in this browser session', () => {
  const local = createMemoryStorage()
  const session = createMemoryStorage()
  const storage = createAuthStorage(local, session)
  storage.setItem('auth-token', 'session-token')
  assert.equal(local.getItem('auth-token'), null)
  assert.equal(session.getItem('auth-token'), 'session-token')
})

test('switching persistence moves refreshed tokens and signout clears both stores', () => {
  const local = createMemoryStorage()
  const session = createMemoryStorage()
  const storage = createAuthStorage(local, session)
  storage.setItem('auth-token', 'temporary')
  storage.setRememberMe(true)
  storage.setItem('auth-token', 'persistent')
  assert.equal(local.getItem('auth-token'), 'persistent')
  assert.equal(session.getItem('auth-token'), null)
  storage.setRememberMe(false)
  storage.setItem('auth-token', 'temporary-again')
  assert.equal(local.getItem('auth-token'), null)
  assert.equal(session.getItem('auth-token'), 'temporary-again')
  storage.removeItem('auth-token')
  assert.equal(storage.getItem('auth-token'), null)
})

test('login rejects invalid data but does not impose a new-password policy on existing accounts', () => {
  assert.equal(loginSchema.safeParse({email:'invalid',password:'',rememberMe:false}).success, false)
  const result = loginSchema.parse({email:' staff@example.com ',password:'old-pass',rememberMe:false})
  assert.equal(result.email, 'staff@example.com')
})

test('new passwords require minimum length and matching confirmation', () => {
  assert.equal(newPasswordSchema.safeParse({password:'short',confirmPassword:'short'}).success, false)
  const mismatch = newPasswordSchema.safeParse({password:'Example-pass-123',confirmPassword:'different'})
  assert.equal(mismatch.success, false)
  if (!mismatch.success) assert.deepEqual(mismatch.error.issues[0].path, ['confirmPassword'])
  assert.equal(newPasswordSchema.safeParse({password:'Example-pass-123',confirmPassword:'Example-pass-123'}).success, true)
})

test('provider errors use Spanish messages without exposing raw server details', () => {
  assert.match(getAuthErrorMessage({code:'invalid_credentials'}), /incorrectos/)
  assert.match(getAuthErrorMessage({code:'over_request_rate_limit'}), /Espera/)
  assert.doesNotMatch(getAuthErrorMessage({message:'Internal private detail'}), /Internal private detail/)
})
