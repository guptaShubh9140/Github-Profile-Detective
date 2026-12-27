const API = 'https://api.github.com'
const TTL = 5 * 60 * 1000
const cache = new Map()

export function normalizeUsername(input) {
  const value = input.trim().replace(/^https?:\/\/github\.com\//i, '').replace(/\/$/, '').replace(/^@/, '')
  return /^[a-z\d](?:[a-z\d-]{0,37}[a-z\d])?$/i.test(value) && !value.includes('--') ? value : null
}

export class GithubError extends Error {
  constructor(message, status) {
    super(message)
    this.status = status
  }
}

async function request(path, signal) {
  const response = await fetch(API + path, {
    signal,
    headers: { Accept: 'application/vnd.github+json', 'X-GitHub-Api-Version': '2022-11-28' },
  })
  if (response.status === 404) throw new GithubError('GitHub could not find this account or resource.', 404)
  if (response.status === 403 || response.status === 429) {
    const reset = Number(response.headers.get('x-ratelimit-reset'))
    const time = reset > 0 ? ' Try again after ' + new Date(reset * 1000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) + '.' : ' Try again in a few minutes.'
    throw new GithubError('GitHub API access is currently limited.' + time, response.status)
  }
  if (!response.ok) throw new GithubError('GitHub returned an unexpected response. Please try again.', response.status)
  return response.json()
}

export async function getInvestigation(username, { signal, refresh = false } = {}) {
  const key = normalizeUsername(username)?.toLowerCase()
  if (!key) throw new GithubError('Enter a valid GitHub username or profile URL.', 400)
  const hit = cache.get(key)
  if (!refresh && hit && Date.now() - hit.fetchedAt < TTL) return hit
  const path = '/users/' + encodeURIComponent(key)
  const profile = await request(path, signal)
  const requests = await Promise.allSettled([
    request(path + '/repos?per_page=100&sort=pushed&direction=desc&type=owner', signal),
    request(path + '/events/public?per_page=100', signal),
  ])
  if (signal?.aborted) throw new DOMException('Search cancelled', 'AbortError')
  const errors = requests.map(result => result.status === 'rejected' ? result.reason.message : null)
  const data = {
    profile,
    repos: requests[0].status === 'fulfilled' ? requests[0].value : null,
    events: requests[1].status === 'fulfilled' ? requests[1].value : null,
    errors,
    fetchedAt: Date.now(),
  }
  if (errors.every(error => !error)) {
    cache.set(key, data)
    if (cache.size > 30) cache.delete(cache.keys().next().value)
  }
  return data
}
