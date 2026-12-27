import { test } from 'node:test'
import assert from 'node:assert/strict'
import { summarize, filterRepositories, activityDays } from '../src/lib/analytics.js'
import { normalizeUsername } from '../src/lib/github.js'

const repos = [
  { name: 'alpha', description: 'A web app', topics: ['web'], language: 'JavaScript', stargazers_count: 10, forks_count: 2, pushed_at: '2025-01-01', fork: false },
  { name: 'beta', description: null, language: 'Python', stargazers_count: 5, forks_count: 3, pushed_at: '2025-02-01', fork: false },
  { name: 'fork', description: 'Copy', language: 'Python', stargazers_count: 99, forks_count: 20, pushed_at: '2025-03-01', fork: true },
]

test('normalizes usernames and rejects invalid paths', () => {
  assert.equal(normalizeUsername(' https://github.com/Octocat/ '), 'Octocat')
  assert.equal(normalizeUsername('@octocat'), 'octocat')
  for (const invalid of ['', 'foo/bar', 'a--b', '-foo', 'foo-', 'a'.repeat(40)]) assert.equal(normalizeUsername(invalid), null)
})

test('summarizes original repositories and primary languages', () => {
  const result = summarize(repos)
  assert.equal(result.stars, 15)
  assert.equal(result.forks, 5)
  assert.equal(result.originals, 2)
  assert.deepEqual(result.languages.map(language => language.percent), [50, 50])
  assert.deepEqual(summarize([]).languages, [])
  assert.equal(summarize(null), null)
})

test('filters by topic, language and original status and sorts without mutation', () => {
  assert.deepEqual(filterRepositories(repos, { query: 'WEB' }).map(repo => repo.name), ['alpha'])
  assert.deepEqual(filterRepositories(repos, { language: 'Python', originals: true }).map(repo => repo.name), ['beta'])
  assert.deepEqual(filterRepositories(repos, { sort: 'stars' }).map(repo => repo.name), ['fork', 'alpha', 'beta'])
  assert.equal(repos[0].name, 'alpha')
})

test('groups public activity in a fixed 28-day UTC period', () => {
  const days = activityDays([{ created_at: '2025-01-28T23:50:00Z' }, { created_at: '2025-01-01T12:00:00Z' }, { created_at: '2024-12-31T23:59:59Z' }], new Date('2025-01-28T16:00:00Z'))
  assert.equal(days.length, 28)
  assert.deepEqual(days[0], { date: '2025-01-01', count: 1 })
  assert.deepEqual(days[27], { date: '2025-01-28', count: 1 })
  assert.equal(days.reduce((sum, day) => sum + day.count, 0), 2)
})
