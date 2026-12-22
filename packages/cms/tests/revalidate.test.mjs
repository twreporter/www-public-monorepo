import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { mkdtemp, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import path from 'node:path'
import test from 'node:test'
import { fileURLToPath, pathToFileURL } from 'node:url'
import ts from 'typescript'

// The helper reads its config at import time, so configure it before loading.
process.env.FRONTEND_REVALIDATE_URL = 'https://example.test/api/revalidate'
process.env.FRONTEND_REVALIDATE_SECRET = 'test-secret'

// Compile the helper and its one import to ESM, so the test needs no Keystone
// runtime and no TypeScript loader.
const here = path.dirname(fileURLToPath(import.meta.url))
const transpile = (/** @type {string} */ file) =>
  ts.transpileModule(readFileSync(file, 'utf8'), {
    compilerOptions: {
      module: ts.ModuleKind.ESNext,
      target: ts.ScriptTarget.ES2022,
    },
  }).outputText

const dir = await mkdtemp(path.join(tmpdir(), 'cms-revalidate-'))
await writeFile(
  path.join(dir, 'environment-variables.mjs'),
  transpile(path.join(here, '../environment-variables.ts'))
)
await writeFile(
  path.join(dir, 'revalidate.mjs'),
  transpile(path.join(here, '../lists/utils/revalidate.ts')).replace(
    "'../../environment-variables'",
    "'./environment-variables.mjs'"
  )
)
const { articleRevalidationSlugs, revalidateArticles } = await import(
  pathToFileURL(path.join(dir, 'revalidate.mjs')).href
)

const draft = { slug: 'a-story', state: 'draft' }
const published = { slug: 'a-story', state: 'published' }

test('a draft that stays a draft purges nothing', () => {
  assert.deepEqual(articleRevalidationSlugs(draft, draft), [])
  assert.deepEqual(articleRevalidationSlugs(undefined, draft), [])
})

test('publishing and unpublishing both purge the slug', () => {
  assert.deepEqual(articleRevalidationSlugs(draft, published), ['a-story'])
  assert.deepEqual(articleRevalidationSlugs(published, draft), ['a-story'])
  assert.deepEqual(articleRevalidationSlugs(undefined, published), ['a-story'])
})

test('deleting a published post purges it, deleting a draft does not', () => {
  assert.deepEqual(articleRevalidationSlugs(published, undefined), ['a-story'])
  assert.deepEqual(articleRevalidationSlugs(draft, undefined), [])
})

test('renaming a published post purges both the old and the new URL', () => {
  assert.deepEqual(
    articleRevalidationSlugs(published, {
      slug: 'renamed',
      state: 'published',
    }),
    ['a-story', 'renamed']
  )
})

test('states other than published are not treated as visible', () => {
  for (const state of ['scheduled', 'archived', 'invisible']) {
    const item = { slug: 'a-story', state }
    assert.deepEqual(articleRevalidationSlugs(item, item), [], state)
  }
})

test('a missing or blank slug is skipped rather than purged', () => {
  assert.deepEqual(
    articleRevalidationSlugs({ state: 'published' }, { state: 'published' }),
    []
  )
  assert.deepEqual(
    articleRevalidationSlugs(
      { slug: '', state: 'published' },
      { slug: '', state: 'published' }
    ),
    []
  )
})

test('nothing is sent when there is nothing to purge', async () => {
  const realFetch = globalThis.fetch
  let called = false
  globalThis.fetch = () => {
    called = true
    return Promise.resolve(new Response('{}'))
  }
  try {
    await revalidateArticles([])
    assert.equal(called, false)
  } finally {
    globalThis.fetch = realFetch
  }
})

test('the slugs are posted with the shared secret', async () => {
  const realFetch = globalThis.fetch
  /** @type {any[]} */
  const calls = []
  globalThis.fetch = (...args) => {
    calls.push(args)
    return Promise.resolve(new Response('{}', { status: 200 }))
  }
  try {
    await revalidateArticles(['a-story', 'renamed'])
  } finally {
    globalThis.fetch = realFetch
  }
  assert.equal(calls.length, 1)
  const [url, init] = calls[0]
  assert.equal(url, 'https://example.test/api/revalidate')
  assert.equal(init.method, 'POST')
  assert.equal(init.headers['x-revalidate-secret'], 'test-secret')
  assert.deepEqual(JSON.parse(init.body), { slugs: ['a-story', 'renamed'] })
})

test('a frontend that errors or refuses does not throw into the mutation', async () => {
  const realFetch = globalThis.fetch
  try {
    globalThis.fetch = () => Promise.reject(new Error('connection refused'))
    await assert.doesNotReject(() => revalidateArticles(['a-story']))

    globalThis.fetch = () =>
      Promise.resolve(new Response('nope', { status: 401 }))
    await assert.doesNotReject(() => revalidateArticles(['a-story']))
  } finally {
    globalThis.fetch = realFetch
  }
})
