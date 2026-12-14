import { test, expect } from '@playwright/test'

const liveSites = {
  'the-kit-locker': 'https://kitroom-beta.vercel.app/',
  cofffree: 'https://coffree-seven.vercel.app/',
  'old-school-business-development': 'https://oldskool-nine.vercel.app/',
  'maison-lacquer': 'https://nails-blue-omega.vercel.app/',
  'wby-games': 'https://wby-delta.vercel.app/',
}
const slugs = ['footballengineering', 'order-matching-engine', 'portfolio-simulation', 'trajectory', 'payment-processing', 'video-platform', 'youtube-trending-analysis', 'cipher-engine', ...Object.keys(liveSites)]

test('project diagrams play in view and headings reveal on scroll', async ({ page }) => {
  test.setTimeout(90000)
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.addInitScript(() => Object.defineProperty(navigator, 'deviceMemory', { get: () => 4 }))
  await page.goto('/', { waitUntil: 'domcontentloaded' })

  const heading = page.getByRole('heading', { name: 'Selected work.' })
  const firstCard = page.locator('.project-item').first()
  const bid = firstCard.locator('.diagram-bid').first()
  await expect(bid).toHaveCSS('animation-name', 'none')
  await expect(page.locator('.intro-signal')).toHaveCSS('visibility', 'hidden', { timeout: 30000 })
  await heading.evaluate((element) => {
    const observer = new MutationObserver(() => {
      if (!element.style.clipPath) return
      element.dataset.revealObserved = 'true'
      observer.disconnect()
    })
    observer.observe(element, { attributes: true, attributeFilter: ['style'] })
    element.scrollIntoView({ block: 'center' })
  })
  await expect(heading).toHaveAttribute('data-reveal-observed', 'true')
  await expect(heading).toHaveCSS('clip-path', 'none')

  await firstCard.scrollIntoViewIfNeeded()
  await page.locator('.project-gallery').hover({ position: { x: 40, y: 100 } })
  await page.evaluate(() => window.addEventListener('wheel', (event) => {
    document.documentElement.dataset.wheelIntercepted = String(event.defaultPrevented)
  }, { once: true }))
  const beforeScroll = await page.evaluate(() => window.scrollY)
  await page.mouse.wheel(0, 190)
  await expect(page.locator('html')).toHaveAttribute('data-wheel-intercepted', 'false')
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(beforeScroll)
  await firstCard.locator('.project-visual').evaluate((figure) => figure.scrollIntoView({ block: 'center' }))
  await expect(bid).toHaveCSS('animation-name', 'bid-depth')
  const start = await bid.evaluate((bar) => getComputedStyle(bar).transform)
  await expect.poll(() => bid.evaluate((bar) => getComputedStyle(bar).transform)).not.toBe(start)
  await expect(page.getByRole('button', { name: /^(pause|play) /iu })).toHaveCount(0)

  await page.emulateMedia({ reducedMotion: 'reduce' })
  await expect(bid).toHaveCSS('animation-name', 'none')

  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await firstCard.getByRole('link', { name: /case study/iu }).click()
  await expect(page).toHaveURL(/\/projects\/order-matching-engine$/u)
  const detailBid = page.locator('.diagram-bid').first()
  await page.locator('.project-visual').evaluate((figure) => figure.scrollIntoView({ block: 'center' }))
  await expect(detailBid).toHaveCSS('animation-name', 'bid-depth')
  const detailStart = await detailBid.evaluate((bar) => getComputedStyle(bar).transform)
  await expect.poll(() => detailBid.evaluate((bar) => getComputedStyle(bar).transform)).not.toBe(detailStart)
  await expect(page.getByRole('button', { name: /^(pause|play) /iu })).toHaveCount(0)
})

test('websites show animated diagrams, real screenshots and verified links', async ({ page, request }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.addInitScript(() => Object.defineProperty(navigator, 'deviceMemory', { get: () => 4 }))
  await page.goto('/#projects', { waitUntil: 'domcontentloaded' })
  await page.getByRole('button', { name: 'Websites', exact: true }).click()
  await expect(page.locator('.project-item')).toHaveCount(Object.keys(liveSites).length)
  const siteCovers = page.locator('.project-gallery .diagram-web-art')
  await expect(siteCovers).toHaveCount(Object.keys(liveSites).length)
  for (const cover of await siteCovers.all()) {
    await cover.evaluate((art) => art.closest('figure').scrollIntoView({ block: 'center' }))
    await expect(cover).toHaveCSS('animation-name', 'diagram-arrival')
    await expect.poll(() => cover.evaluate((art) => Boolean(art.getAnimations()[0]?.currentTime))).toBe(true)
  }
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await expect(siteCovers.first()).toHaveCSS('animation-name', 'none')
  await expect(page.getByRole('link', { name: 'Open live site: The Kit Locker' })).toHaveAttribute('href', liveSites['the-kit-locker'])
  for (const [slug, site] of Object.entries(liveSites)) {
    const route = `/projects/${slug}`
    await expect(page.locator(`.project-gallery a[href='${route}']`)).toHaveCount(1)
    const html = await (await request.get(route)).text()
    expect(html).toContain(`href="${site}"`)
  }
  await page.getByRole('link', { name: 'Read The Kit Locker case study' }).click()
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('The Kit Locker')
  await expect(page.locator('.detail-feature .diagram-packets')).toHaveCount(1)
  const walkthrough = page.getByRole('region', { name: 'Interface walkthrough' })
  await expect(walkthrough.locator('figcaption')).toHaveCount(2)
  await expect(walkthrough.getByText('Both paths stay visible')).toBeVisible()
  for (const preview of await walkthrough.getByRole('img').all()) {
    await preview.scrollIntoViewIfNeeded()
    await expect.poll(() => preview.evaluate((image) => image.naturalWidth)).toBeGreaterThan(0)
  }
  await expect(page.getByRole('link', { name: 'Open live site' })).toHaveAttribute('href', liveSites['the-kit-locker'])
  await expect(page.getByRole('link', { name: 'View source' })).toHaveCount(0)
  await page.goto('/projects/wby-games', { waitUntil: 'domcontentloaded' })
  await expect(page.getByRole('link', { name: 'View source' })).toHaveAttribute('href', 'https://github.com/JaydinCodes/wby')
})

test('homepage navigation, project filters, details, services, and enquiry links', async ({ page }) => {
  const errors = []
  page.on('pageerror', (error) => errors.push(error.message))
  page.on('console', (message) => { if (message.type() === 'error') errors.push(message.text()) })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/', { waitUntil: 'domcontentloaded' })
  await expect(page.getByRole('heading', { level: 1 })).toHaveAccessibleName('Jaydin Morrison.')
  await expect(page.locator('#about img')).toHaveCount(0)
  await page.keyboard.press('Tab')
  await expect(page.getByRole('link', { name: 'Skip to content' })).toBeFocused()
  await page.keyboard.press('Enter')
  await expect(page.locator('main')).toBeFocused()
  await page.getByRole('link', { name: 'View projects' }).click()
  await expect(page).toHaveURL(/#projects$/)
  const gallery = page.locator('.project-gallery')
  await expect(gallery).toHaveCSS('display', 'grid')
  await expect(gallery).toHaveCSS('overflow-x', 'visible')
  expect(await gallery.evaluate((element) => element.scrollWidth)).toBe(await gallery.evaluate((element) => element.clientWidth))
  await page.getByRole('button', { name: 'Fintech' }).click()
  await expect(page.locator('.project-item')).toHaveCount(2)
  await page.getByRole('link', { name: /read the portfolio simulation/iu }).click()
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Portfolio Simulation Engine')
  await expect(page.getByRole('link', { name: 'View source' })).toHaveAttribute('href', 'https://github.com/JaydinCodes/portfolio-simulation')
  await page.getByRole('link', { name: /next case study/iu }).click()
  await expect(page.getByRole('link', { name: /open live preview/iu })).toHaveAttribute('href', 'https://trajectory-eta-nine.vercel.app/')
  await page.getByRole('link', { name: 'All projects' }).click()
  await expect(page).toHaveURL(/#projects$/)
  await page.getByRole('link', { name: 'Services', exact: true }).click()
  await expect(page).toHaveURL(/#services$/)
  for (const service of await page.locator('.service-item').all()) {
    await service.locator('summary').click()
    await expect(service.getByRole('link')).toHaveAttribute('href', /^\/\?service=[a-z]+#project-brief$/u)
    await expect(service.locator('li')).toHaveCount(3)
    await service.locator('summary').click()
  }
  const frontend = page.getByRole('tab', { name: /frontend development/iu })
  await frontend.focus()
  await page.keyboard.press('ArrowDown')
  await expect(page.getByRole('tab', { name: /backend development/iu })).toHaveAttribute('aria-selected', 'true')
  await expect(page.getByRole('tabpanel')).toContainText('FastAPI')
  await page.getByRole('link', { name: "Let's collaborate" }).click()
  await expect(page).toHaveURL(/#contact$/)
  await expect(page.getByRole('link', { name: 'Start an enquiry' })).toHaveAttribute('href', '#project-brief')
  await expect(page.getByRole('link', { name: 'GitHub' }).first()).toHaveAttribute('href', 'https://github.com/JaydinCodes')
  await expect(page.getByRole('link', { name: 'LinkedIn' }).first()).toHaveAttribute('href', /linkedin\.com\/in\/jaydin-morrison/u)
  expect(errors).toEqual([])
})

test('service links preselect the project brief and prepare a draft on mobile', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/#services', { waitUntil: 'domcontentloaded' })
  const automation = page.locator('.service-item').filter({ hasText: 'Business automation' })
  await automation.locator('summary').click()
  await automation.getByRole('link', { name: 'Discuss this service' }).click()
  await expect(page).toHaveURL(/\?service=automation#project-brief$/u)
  const brief = page.getByRole('region', { name: 'Project brief' })
  await expect(brief.getByLabel('Service')).toHaveValue('automation')
  await expect(page.getByRole('link', { name: 'jaydenmorrison2017@gmail.com' })).toHaveAttribute('href', 'mailto:jaydenmorrison2017@gmail.com')
  const draft = brief.getByRole('button', { name: 'Open email draft' })
  await draft.click()
  const goal = brief.getByLabel('What are you building?')
  await expect(goal).toBeFocused()
  await goal.fill('Automate weekly reports.')
  await brief.getByLabel('Timeline').fill('Next month')
  await brief.getByLabel('Budget').fill('R10,000')
  await draft.click()
  await expect(brief.getByRole('status')).toContainText('Nothing has been sent yet.')
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390)
})

test('mobile menu, reduced motion, fallback art and overflow', async ({ browser }, testInfo) => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, reducedMotion: 'reduce' })
  try {
    await page.goto('/', { waitUntil: 'domcontentloaded' })
    await expect(page.locator('.hero-stage')).toHaveAttribute('data-scene', 'still')
    await expect(page.locator('.hero-stage canvas')).toHaveCount(0)
    await expect(page.getByRole('button', { name: /^(pause|play) /iu })).toHaveCount(0)
    for (const width of [320, 390, 768]) {
      await page.setViewportSize({ width, height: 844 })
      const layout = await page.evaluate(() => ({
        scrollWidth: document.documentElement.scrollWidth,
        sceneWidth: document.querySelector('.architecture-scene').getBoundingClientRect().width,
        stageWidth: document.querySelector('.architecture-stage').getBoundingClientRect().width,
      }))
      expect(layout.scrollWidth, `Viewport ${width}: architecture scene ${layout.sceneWidth}px / stage ${layout.stageWidth}px`).toBe(width)
      expect(layout.sceneWidth).toBeLessThanOrEqual(layout.stageWidth + 0.5)
      const heading = page.locator('.hero-outline > span').last()
      const lastLetter = await heading.boundingBox()
      expect(lastLetter.x + lastLetter.width).toBeLessThanOrEqual(width)
    }
    await page.setViewportSize({ width: 390, height: 844 })
    await page.screenshot({ path: testInfo.outputPath('mobile.png'), animations: 'disabled' })
    await page.setViewportSize({ width: 320, height: 568 })
    await expect(page.locator('.tech-band')).toBeInViewport()
    await page.setViewportSize({ width: 390, height: 844 })
    const menu = page.getByRole('button', { name: 'Open menu' })
    await menu.click()
    await page.keyboard.press('Escape')
    await expect(menu).toBeFocused()
    await menu.click()
    await page.getByRole('navigation', { name: 'Mobile navigation' }).getByRole('link', { name: 'Work' }).click()
    await expect(page).toHaveURL(/#projects$/)
    await expect(page.getByRole('navigation', { name: 'Mobile navigation' })).toBeHidden()
    await expect(page.getByRole('heading', { name: 'Selected work.' })).toBeInViewport()
  } finally {
    await page.close()
  }
})

test('desktop WebGL renders nonblank, changing pixels and supports fallback', async ({ browser }, testInfo) => {
  test.setTimeout(90000)
  const desktop = await browser.newPage({ viewport: { width: 1440, height: 900 }, reducedMotion: 'no-preference' })
  try {
    await desktop.addInitScript(() => {
      Object.defineProperty(navigator, 'deviceMemory', { get: () => 8 })
      Object.defineProperty(navigator, 'hardwareConcurrency', { get: () => 8 })
      const getContext = HTMLCanvasElement.prototype.getContext
      HTMLCanvasElement.prototype.getContext = function (type, options) {
        return getContext.call(this, type, type === 'webgl2' ? { ...options, failIfMajorPerformanceCaveat: false } : options)
      }
    })
    const errors = []
    desktop.on('pageerror', (error) => errors.push(error.message))
    desktop.on('console', (message) => { if (message.type() === 'error') errors.push(message.text()) })
    await desktop.goto('/', { waitUntil: 'domcontentloaded' })
    await expect(desktop.locator('.hero-stage')).toHaveAttribute('data-scene', 'live', { timeout: 25000 })
    const canvas = desktop.locator('.sculpture-live canvas')
    const still = await canvas.screenshot()
    const litPixels = await desktop.evaluate(async (encoded) => {
      const raw = await fetch(`data:image/png;base64,${encoded}`)
      const picture = await createImageBitmap(await raw.blob())
      const sample = new OffscreenCanvas(picture.width, picture.height).getContext('2d')
      sample.drawImage(picture, 0, 0)
      const { data } = sample.getImageData(0, 0, picture.width, picture.height)
      let lit = 0
      for (let index = 0; index < data.length; index += 4) if (data[index] > 130 || data[index + 1] > 130) lit++
      return lit
    }, still.toString('base64'))
    expect(litPixels).toBeGreaterThan(1500)
    await desktop.mouse.move(1100, 300)
    await expect.poll(async () => (await canvas.screenshot()).equals(still)).toBe(false)
    expect(await desktop.evaluate(() => document.documentElement.scrollWidth)).toBe(1440)
    await expect(desktop.getByRole('button', { name: /^(pause|play) /iu })).toHaveCount(0)
    await desktop.screenshot({ path: testInfo.outputPath('desktop.png'), animations: 'disabled' })
    await desktop.addInitScript(() => {
      const getContext = HTMLCanvasElement.prototype.getContext
      HTMLCanvasElement.prototype.getContext = function (type, ...args) {
        if (!type.startsWith('webgl')) return getContext.call(this, type, ...args)
        document.documentElement.dataset.testWebglProbe = 'blocked'
        return null
      }
    })
    await desktop.reload({ waitUntil: 'domcontentloaded' })
    await expect(desktop.locator('html')).toHaveAttribute('data-test-webgl-probe', 'blocked')
    await expect(desktop.locator('.hero-stage')).toHaveAttribute('data-scene', 'still')
    await expect(desktop.locator('.hero-stage canvas')).toHaveCount(0)
    await expect(desktop.getByRole('link', { name: 'View projects' })).toBeVisible()
    await desktop.screenshot({ path: testInfo.outputPath('webgl-fallback.png'), animations: 'disabled' })
    expect(errors).toEqual([])
  } finally {
    await desktop.close()
  }
})

test('all project routes, robot policy, sitemap, static art, and OG image respond', async ({ request }) => {
  for (const slug of slugs) {
    const response = await request.get(`/projects/${slug}`)
    expect(response.ok()).toBe(true)
    expect(await response.text()).toContain(`https://jaydinmorrison.vercel.app/projects/${slug}`)
  }
  expect((await request.get('/projects/unknown')).status()).toBe(404)
  const sitemap = await (await request.get('/sitemap.xml')).text()
  for (const slug of slugs) expect(sitemap).toContain(`/projects/${slug}`)
  expect(await (await request.get('/robots.txt')).text()).toContain('Sitemap: https://jaydinmorrison.vercel.app/sitemap.xml')
  const share = await request.get('/opengraph-image')
  expect(share.ok()).toBe(true)
  expect(share.headers()['content-type']).toContain('image/png')
  expect((await share.body()).length).toBeGreaterThan(10000)
  expect((await request.get('/sculpture.webp')).headers()['content-type']).toContain('image/webp')
  expect((await request.get('/cipher-regression.png')).ok()).toBe(true)
})

test('featured rail, in-development project and interactive stack stay accessible', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto('/#projects', { waitUntil: 'domcontentloaded' })
  const featured = page.getByRole('region', { name: 'Engineering in focus.' })
  const track = featured.locator('.featured-track')
  await expect(track.locator('.feature-card')).toHaveCount(4)
  await expect.poll(() => track.evaluate((element) => element.scrollWidth - element.clientWidth)).toBeGreaterThan(0)
  await expect(featured.getByRole('button', { name: 'Next featured project' })).toBeEnabled()
  await expect(featured.getByRole('button', { name: 'Previous featured project' })).toBeDisabled()
  await featured.getByRole('button', { name: 'Next featured project' }).click()
  await expect.poll(() => track.evaluate((element) => element.scrollLeft)).toBeGreaterThan(0)
  await featured.getByRole('button', { name: 'Previous featured project' }).click()
  await expect.poll(() => track.evaluate((element) => element.scrollLeft)).toBeLessThan(3)
  await expect(page.locator('.reading-progress')).toBeHidden()
  await page.getByRole('button', { name: 'AI & Vision', exact: true }).click()
  await expect(page.locator('.project-gallery .project-item')).toHaveCount(1)
  await page.getByRole('link', { name: 'Read the FootballEngineering case study' }).click()
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('FootballEngineering')
  await expect(page.locator('.detail-status')).toContainText('In development')
  await expect(page.getByRole('link', { name: 'View source' })).toHaveAttribute('href', 'https://github.com/JaydinCodesAgain/footballengineering')
  await page.goto('/#stack', { waitUntil: 'domcontentloaded' })
  await page.getByRole('tab', { name: /backend development/iu }).click()
  await expect(page.getByRole('tabpanel').locator('.network-active text')).toHaveText('API')
  await expect(page.getByRole('tabpanel').locator('.network-active .network-node')).toHaveAttribute('r', '19')
  await expect(page.getByRole('tabpanel').locator('.network-node[r="19"]')).toHaveCount(6)
  await page.setViewportSize({ width: 390, height: 844 })
  await expect.poll(() => track.evaluate((element) => element.scrollWidth - element.clientWidth)).toBeGreaterThan(0)
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390)
})


test('kinetic hero moves on mobile without WebGL and respects motion controls', async ({ page }, testInfo) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.addInitScript(() => Object.defineProperty(navigator, 'deviceMemory', { get: () => 4 }))
  await page.goto('/', { waitUntil: 'domcontentloaded' })
  const stage = page.locator('.hero-stage')
  const rotor = stage.locator('.scene-rotor')
  const control = page.getByRole('button', { name: 'Ambient motion' })
  await expect(stage).toHaveAttribute('data-scene', 'still')
  await expect(stage.locator('canvas')).toHaveCount(0)
  await expect(stage).toHaveAttribute('data-motion-state', 'running')
  await expect(rotor).toHaveCSS('animation-name', 'studio-orbit')
  const before = await rotor.evaluate((element) => getComputedStyle(element).transform)
  await expect.poll(() => rotor.evaluate((element) => getComputedStyle(element).transform)).not.toBe(before)
  await expect(stage.locator('.scene-object')).toHaveCSS('animation-name', 'studio-float')
  await control.click()
  await expect(control).toHaveAttribute('aria-pressed', 'false')
  await expect(rotor).toHaveCSS('animation-play-state', 'paused')
  await control.click()
  await expect(control).toHaveAttribute('aria-pressed', 'true')
  await expect(rotor).toHaveCSS('animation-play-state', 'running')
  await page.screenshot({ path: testInfo.outputPath('kinetic-mobile.png'), animations: 'disabled' })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await expect(control).toHaveCount(0)
  await expect(rotor).toHaveCSS('animation-name', 'none')
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390)
})

test('first-paint hero animation does not require client scripts', async ({ browser }, testInfo) => {
  const page = await browser.newPage({ javaScriptEnabled: false, viewport: { width: 1440, height: 900 }, reducedMotion: 'no-preference' })
  try {
    await page.goto('/', { waitUntil: 'domcontentloaded' })
    await expect(page.locator('.hero-stage')).toHaveAttribute('data-motion-state', 'initial')
    await expect(page.locator('.scene-rotor')).toHaveCSS('animation-name', 'studio-orbit')
    await expect(page.locator('.hero-line > span').first()).toHaveCSS('animation-name', 'studio-letter')
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
    await expect(page.getByRole('link', { name: 'View projects' })).toBeVisible()
    await page.screenshot({ path: testInfo.outputPath('kinetic-desktop.png'), animations: 'disabled' })
  } finally { await page.close() }
})


test('native scrolling is not intercepted outside the gallery', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.addInitScript(() => Object.defineProperty(navigator, 'deviceMemory', { get: () => 4 }))
  await page.goto('/', { waitUntil: 'domcontentloaded' })
  await expect(page.locator('[data-motion-engine="ready"]')).toHaveCount(1)
  await expect(page.locator('html')).not.toHaveClass(/lenis/u)
  await page.evaluate(() => window.addEventListener('wheel', (event) => {
    document.documentElement.dataset.nativeWheel = String(event.defaultPrevented)
  }, { once: true }))
  await page.mouse.move(250,350)
  const initial = await page.evaluate(() => window.scrollY)
  await page.mouse.wheel(0,220)
  await expect(page.locator('html')).toHaveAttribute('data-native-wheel','false')
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(initial)
})

test('architecture study responds to layer and rotation controls without WebGL', async ({ page }, testInfo) => {
  await page.setViewportSize({ width:390, height:844 })
  await page.emulateMedia({ reducedMotion:'reduce' })
  await page.goto('/', { waitUntil:'domcontentloaded' })
  const study = page.getByRole('region', { name:'From signal to system.' })
  await study.getByRole('button', { name:'Deliver', exact:true }).click()
  await expect(study.locator('.architecture-scene')).toHaveAttribute('data-active-layer','2')
  await expect(study.getByRole('button', { name:'Deliver', exact:true })).toHaveAttribute('aria-pressed','true')
  await expect(study.locator('.architecture-layer[data-selected="true"]')).toHaveCount(1)
  const rotation = study.getByRole('slider', { name:'Rotate view' })
  const previous = await study.locator('.architecture-model').evaluate((element) => getComputedStyle(element).transform)
  await rotation.focus()
  await rotation.press('End')
  await expect(rotation).toHaveValue('40')
  await expect.poll(() => study.locator('.architecture-model').evaluate((element) => getComputedStyle(element).transform)).not.toBe(previous)
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390)
  await page.setViewportSize({ width:320, height:844 })
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320)
  const scene = await study.locator('.architecture-scene').boundingBox()
  expect(scene.x + scene.width).toBeLessThanOrEqual(320)
  await study.getByRole('button', { name:'Ingest', exact:true }).click()
  await expect(study.locator('.architecture-scene')).toHaveAttribute('data-active-layer','0')
  await expect(rotation).toBeVisible()
  await study.screenshot({ path:testInfo.outputPath('architecture-study-320.png'), animations:'disabled' })
})

test('case study navigation remains functional with motion enabled', async ({ page }) => {
  await page.emulateMedia({ reducedMotion:'no-preference' })
  await page.goto('/projects/order-matching-engine', { waitUntil:'domcontentloaded' })
  await page.getByRole('link', { name:/next case study/i }).click()
  await expect(page).toHaveURL(/\/projects\/the-kit-locker$/u)
  await expect(page.getByRole('heading', { level:1 })).toHaveText('The Kit Locker')
  await page.getByRole('link', { name:/next case study/i }).click()
  await expect(page).toHaveURL(/\/projects\/portfolio-simulation$/u)
  await expect(page.getByRole('heading', { level:1 })).toHaveText('Portfolio Simulation Engine')
})


test('browser demo order matching preserves price-time priority and partial fills', async ({ page }) => {
  const { initialBook, addLimitOrder } = await import('../data/lab-engines.mjs')
  const state=addLimitOrder(initialBook(),'buy',10010,10)
  expect(state.trades.map(({restingId,quantity,price})=>({restingId,quantity,price}))).toEqual([{restingId:4,quantity:8,price:10010},{restingId:5,quantity:2,price:10010}])
  expect(state.orders.find(order=>order.id===5).quantity).toBe(5)
  expect(addLimitOrder(state,'buy',NaN,5).nextId).toBe(state.nextId)
  await page.emulateMedia({reducedMotion:'reduce'})
  await page.goto('/#playground',{waitUntil:'domcontentloaded'})
  const panel=page.locator('#playground .lab-panel')
  await panel.getByRole('button',{name:'Submit limit order'}).click()
  await expect(panel.getByRole('status')).toHaveText('Order #7: 10 filled, 0 resting.')
  await expect(panel.locator('[data-trade-row]')).toHaveCount(2)
  await panel.getByRole('button',{name:'Reset demo'}).click()
  await expect(panel.locator('[data-trade-row]')).toHaveCount(0)
  await page.goto('/projects/order-matching-engine',{waitUntil:'domcontentloaded'})
  await expect(page.getByRole('region',{name:'Interactive experiment'}).getByRole('button',{name:'Submit limit order'})).toBeVisible()
})

test('engineering playground experiments respond and stay within small mobile screens', async ({page},testInfo) => {
  await page.setViewportSize({width:320,height:844})
  await page.emulateMedia({reducedMotion:'reduce'})
  await page.goto('/#playground',{waitUntil:'domcontentloaded'})
  const selector=page.getByRole('group',{name:'Choose an engineering experiment'})
  const panel=page.locator('#playground .lab-panel')
  await selector.getByRole('button',{name:/football intelligence/i}).click()
  await panel.getByRole('button',{name:'Next observation'}).click()
  await panel.getByRole('button',{name:'Next observation'}).click()
  await expect(panel.locator('[data-coverage]')).toHaveText('67%')
  await expect(panel.locator('[data-ball]')).toHaveCount(0)
  await expect(panel.getByRole('status')).toContainText('Lost')
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320)
  await selector.getByRole('button',{name:/portfolio risk/i}).click()
  const previous=await panel.locator('[data-var]').textContent()
  await panel.getByLabel('Confidence level').selectOption('0.99')
  await expect.poll(()=>panel.locator('[data-var]').textContent()).not.toBe(previous)
  await panel.getByLabel('Simulation model').selectOption('stress_bootstrap')
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320)
  await selector.getByRole('button',{name:/data explorer/i}).click()
  await panel.getByLabel('Upload time').selectOption('Morning')
  await expect(panel.locator('[data-row-count]')).toHaveText('3')
  await panel.getByLabel('Measure').selectOption('likes')
  await expect(panel.locator('.data-bar-row').first()).toContainText('6,200')
  await selector.getByRole('button',{name:/video pipeline/i}).click()
  for(let i=0;i<6;i++) await panel.getByRole('button',{name:'Advance pipeline'}).click()
  await expect(panel.locator('[data-completed-jobs]')).toHaveText('3')
  await expect(panel.getByRole('button',{name:'Advance pipeline'})).toBeDisabled()
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320)
  await panel.screenshot({path:testInfo.outputPath('playground-mobile.png'),animations:'disabled'})
})

test('risk demo calculates loss-based metrics from the existing deterministic sample engine', async () => {
  const {demo,metrics}=await import('../data/lab-risk.mjs')
  const sample=demo()
  const result=metrics(sample.simulations.bootstrap,.95)
  const stress=metrics(sample.simulations.stress_bootstrap,.95)
  expect(result.losses).toHaveLength(10000)
  expect(result.cvar).toBeGreaterThanOrEqual(result.varLoss)
  expect(stress.cvar).toBeGreaterThan(result.cvar)
  expect(demo().simulations.bootstrap.slice(0,10)).toEqual(sample.simulations.bootstrap.slice(0,10))
})
