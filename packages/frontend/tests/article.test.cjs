const assert = require('node:assert/strict')
const { readFileSync, existsSync } = require('node:fs')
const Module = require('node:module')
const path = require('node:path')
const { test } = require('node:test')
const ts = require('typescript')
const React = require('react')
const { renderToStaticMarkup } = require('react-dom/server')

// Compile the actual frontend modules with the project's existing TypeScript
// dependency, resolving its @ alias without adding a test-runner dependency.
const src = path.resolve(__dirname, '../src')
const modules = new Map()
function load(name) {
  const base = path.join(src, name)
  const filename = ['.ts', '.tsx', '/index.ts', '/index.tsx']
    .map((extension) => base + extension)
    .find(existsSync)
  if (!filename) throw new Error(`Missing source module: ${name}`)
  if (modules.has(filename)) return modules.get(filename).exports
  const mod = new Module(filename, module)
  mod.filename = filename
  mod.paths = Module._nodeModulePaths(path.dirname(filename))
  const nativeRequire = mod.require.bind(mod)
  mod.require = (id) =>
    id.startsWith('@/') ? load(id.slice(2)) : nativeRequire(id)
  modules.set(filename, mod)
  const { outputText } = ts.transpileModule(readFileSync(filename, 'utf8'), {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2020,
      jsx: ts.JsxEmit.ReactJSX,
      esModuleInterop: true,
    },
  })
  mod._compile(outputText, filename)
  return mod.exports
}

const { safeContentUrl, articleDate } = load('components/article/lexical/data')
const { buildShareUrl } = load('utils/share-url')
const { isFullscreenHero } = load('components/article/hero/fullscreen')
const { HeroType } = load('enums/article')
const { articleHeadings } = load('components/article/lexical/headings')
const { parseRevalidateSlugs, MAX_SLUGS } = load('utils/revalidate-payload')
const { articleCacheTag, ARTICLE_CACHE_TAG } = load('constants/cache')

test('CMS links reject authority escapes, script schemes, and control characters', () => {
  for (const url of [
    '/\\evil.com',
    '//evil.com',
    'javascript:alert(1)',
    'https://examp\nle.com',
    '/foo\u0000bar',
  ]) {
    assert.equal(safeContentUrl(url), undefined, url)
  }
  for (const url of [
    '/a/story',
    '#section',
    'https://example.com/a?x=1',
    'mailto:a@example.com',
    'tel:123',
  ]) {
    assert.equal(safeContentUrl(` ${url} `), url)
  }
  assert.equal(safeContentUrl(null), undefined)
})

test('dates use padded Taiwan calendar dates and tolerate missing or invalid values', () => {
  assert.equal(articleDate('2024-03-05T00:00:00Z'), '2024/03/05')
  assert.equal(articleDate('2024-12-31T16:00:00Z'), '2025/01/01')
  assert.equal(articleDate(), '')
  assert.equal(articleDate('invalid'), '')
})

test('every share service preserves URLs and Unicode titles without double encoding', () => {
  const url = 'https://www.twreporter.org/a/example?a=1&b=中文#section'
  const title = '報導者 & 測試'
  for (const service of ['facebook', 'twitter', 'line']) {
    const destination = new URL(buildShareUrl(service, { url, title }))
    assert.equal(
      destination.searchParams.get(service === 'facebook' ? 'link' : 'url'),
      url
    )
    if (service === 'twitter')
      assert.equal(destination.searchParams.get('text'), `${title} #報導者`)
  }
})

test('revalidation payloads accept CMS slugs and reject everything else', () => {
  assert.deepEqual(parseRevalidateSlugs({ slugs: ['a-story', 'x2'] }), [
    'a-story',
    'x2',
  ])
  for (const body of [
    null,
    'a-story',
    {},
    { slugs: 'a-story' },
    { slugs: [] },
    { slugs: ['a-story', 42] },
    { slugs: ['Upper-Case'] },
    { slugs: ['has space'] },
    { slugs: ['../../etc/passwd'] },
    { slugs: ['a-story?x=1'] },
    { slugs: ['a'.repeat(201)] },
    { slugs: Array.from({ length: MAX_SLUGS + 1 }, (_, i) => `s${i}`) },
  ]) {
    assert.equal(parseRevalidateSlugs(body), null, JSON.stringify(body))
  }
})

test('article cache tags are namespaced per slug', () => {
  assert.equal(articleCacheTag('a-story'), `${ARTICLE_CACHE_TAG}:a-story`)
  assert.notEqual(articleCacheTag('a'), articleCacheTag('b'))
})

test('the support box renders the donate pill as a real link, with no JS needed', () => {
  const SupportBox = load('components/article/support-box').default
  const markup = renderToStaticMarkup(React.createElement(SupportBox))
  const anchor = markup.match(/<a\s[^>]*>/)
  assert.ok(anchor, 'expected the donate button to render as an anchor')
  const {
    EXTERNAL_LINKS,
  } = require('@twreporter/react-typescript-components/lib/constants/external-links')
  assert.ok(anchor[0].includes(`href="${EXTERNAL_LINKS.monthlyDonation}"`))
  assert.ok(
    !markup.includes('<button'),
    'the donate pill must not nest a button inside the link'
  )
})

test('fullscreen hero requires a usable image and excludes embedded media', () => {
  const article = {
    heroSize: 'full',
    heroImage: { imageFile: { url: '/photo.jpg' } },
  }
  assert.equal(isFullscreenHero(article), true)
  assert.equal(
    isFullscreenHero({ ...article, heroType: HeroType.EMBEDDED }),
    false
  )
  assert.equal(isFullscreenHero({ ...article, heroSize: 'medium' }), false)
  assert.equal(isFullscreenHero({ ...article, heroImage: undefined }), false)
})

test('table of contents retains infobox and annotation headings with original paths', () => {
  const heading = (title) => ({
    type: 'heading',
    tag: 'h2',
    children: [{ type: 'text', text: title }],
  })
  assert.deepEqual(
    articleHeadings([
      heading('Main'),
      { type: 'infobox', children: [heading('Info')] },
      { type: 'annotation-content', children: [heading('Note')] },
    ]),
    [
      { id: 'article-heading-0', title: 'Main' },
      { id: 'article-heading-1-0', title: 'Info' },
      { id: 'article-heading-2-0', title: 'Note' },
    ]
  )
})

test('body image markup reserves space with dimensions or a fallback aspect ratio', () => {
  const RichText = load('components/article/lexical/rich-text').default
  const renderImage = (dimensions) =>
    renderToStaticMarkup(
      React.createElement(RichText, {
        value: {
          root: {
            children: [
              { type: 'image', imageUrl: '/photo.jpg', ...dimensions },
            ],
          },
        },
      })
    )
  assert.match(
    renderImage({ width: 800, height: 1200 }),
    /width="800" height="1200"/
  )
  assert.match(renderImage({}), /aspect-ratio:3 \/ 2/)
  assert.match(renderImage({ width: 0, height: -1 }), /aspect-ratio:3 \/ 2/)
})

test('hero image is visible in server markup before hydration', () => {
  const HeroImage = load('components/article/hero/image').default
  const html = renderToStaticMarkup(
    React.createElement(HeroImage, { src: '/photo.jpg', alt: 'Photo' })
  )
  assert.match(html, /<img /)
  assert.doesNotMatch(html, /opacity-0|aria-busy|animate-pulse/)
})
