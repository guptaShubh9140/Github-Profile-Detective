import { test } from 'node:test'
import assert from 'node:assert/strict'
import { getInvestigation } from '../src/lib/github.js'

test('caches complete responses, supports refresh and distinguishes partial failures', async context => {
  let requests = 0
  context.mock.method(globalThis, 'fetch', async url => {
    requests++
    if (url.includes('/events')) return Response.json([], { status: 200 })
    if (url.includes('/repos')) return Response.json([], { status: 200 })
    return Response.json({ login: 'test-cache' })
  })
  const first = await getInvestigation('test-cache')
  assert.equal(requests, 3)
  assert.equal(await getInvestigation('TEST-CACHE'), first)
  assert.equal(requests, 3)
  await getInvestigation('test-cache', { refresh: true })
  assert.equal(requests, 6)
  globalThis.fetch.mock.mockImplementation(async url => url.includes('/events') ? new Response('', { status: 429 }) : Response.json(url.includes('/repos') ? [] : { login: 'partial' }))
  const partial = await getInvestigation('partial')
  assert.equal(partial.events, null)
  assert.deepEqual(partial.repos, [])
  assert.match(partial.errors[1], /limited/)
})

test('distinguishes missing account and invalid input', async context => {
  context.mock.method(globalThis, 'fetch', async () => new Response('', { status: 404 }))
  await assert.rejects(getInvestigation('missing-account'), { status: 404 })
  await assert.rejects(getInvestigation('invalid/user'), { status: 400 })
})
