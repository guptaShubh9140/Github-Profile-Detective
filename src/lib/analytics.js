export const formatNumber = value => new Intl.NumberFormat('en', { notation: 'compact', maximumFractionDigits: 1 }).format(value)
export const formatDate = value => value ? new Intl.DateTimeFormat('en', { dateStyle: 'medium' }).format(new Date(value)) : 'Unknown'

export function summarize(repos) {
  if (!repos) return null
  const owned = repos.filter(repo => !repo.fork)
  const languages = new Map()
  for (const repo of owned) {
    if (repo.language) languages.set(repo.language, (languages.get(repo.language) || 0) + 1)
  }
  const languageTotal = [...languages.values()].reduce((sum, value) => sum + value, 0)
  return {
    stars: owned.reduce((sum, repo) => sum + repo.stargazers_count, 0),
    forks: owned.reduce((sum, repo) => sum + repo.forks_count, 0),
    originals: owned.length,
    languages: [...languages].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).map(([name, count]) => ({ name, count, percent: count / languageTotal * 100 })),
  }
}

export function filterRepositories(repos, { query = '', language = '', sort = 'updated', originals = false } = {}) {
  return (repos || []).filter(repo => {
    const matches = [repo.name, repo.description, ...(repo.topics || [])].some(text => text?.toLowerCase().includes(query.toLowerCase().trim()))
    return matches && (!language || repo.language === language) && (!originals || !repo.fork)
  }).sort((a, b) => {
    if (sort === 'stars') return b.stargazers_count - a.stargazers_count
    if (sort === 'forks') return b.forks_count - a.forks_count
    if (sort === 'name') return a.name.localeCompare(b.name)
    return Date.parse(b.pushed_at || b.updated_at) - Date.parse(a.pushed_at || a.updated_at)
  })
}

export function activityDays(events, now = new Date()) {
  const end = new Date(now)
  end.setUTCHours(0, 0, 0, 0)
  const days = Array.from({ length: 28 }, (_, index) => {
    const date = new Date(end)
    date.setUTCDate(date.getUTCDate() - 27 + index)
    return { date: date.toISOString().slice(0, 10), count: 0 }
  })
  const byDate = new Map(days.map(day => [day.date, day]))
  for (const event of events || []) {
    const day = byDate.get(event.created_at?.slice(0, 10))
    if (day) day.count++
  }
  return days
}
