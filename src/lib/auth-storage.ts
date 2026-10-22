type StorageLike = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>
const preferenceKey = 'workshop.auth.remember.v1'

export function createAuthStorage(local: StorageLike, session: StorageLike) {
  return {
    getRememberMe: () => local.getItem(preferenceKey) === 'true',
    setRememberMe: (rememberMe: boolean) => local.setItem(preferenceKey, String(rememberMe)),
    getItem: (key: string) => session.getItem(key) ?? local.getItem(key),
    setItem: (key: string, value: string) => {
      const rememberMe = local.getItem(preferenceKey) === 'true'
      const target = rememberMe ? local : session
      const other = rememberMe ? session : local
      target.setItem(key, value)
      other.removeItem(key)
    },
    removeItem: (key: string) => { local.removeItem(key); session.removeItem(key) },
  }
}

export function createMemoryStorage(): StorageLike {
  const values = new Map<string, string>()
  return { getItem: (key) => values.get(key) ?? null, setItem: (key, value) => { values.set(key, value) }, removeItem: (key) => { values.delete(key) } }
}
