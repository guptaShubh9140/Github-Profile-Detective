export function readStorage(key, fallback) {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? fallback
  } catch {
    return fallback
  }
}

export function writeStorage(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch {
    // Private browsing and storage policies can disable persistence.
  }
}

export function savedNames(key) {
  const value = readStorage(key, [])
  return Array.isArray(value) ? value.filter(item => typeof item === 'string').slice(0, 12) : []
}
