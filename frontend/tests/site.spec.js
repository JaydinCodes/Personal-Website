import { test, expect } from '@playwright/test'

const liveSites = {
  'the-kit-locker': 'https://kitroom-beta.vercel.app/',
  cofffree: 'https://coffree-seven.vercel.app/',
  'old-school-business-development': 'https://oldskool-nine.vercel.app/',
  'maison-lacquer': 'https://nails-blue-omega.vercel.app/',
  'wby-games': 'https://wby-delta.vercel.app/',
}
const slugs = ['footballengineering', 'order-matching-engine', 'portfolio-simulation', 'trajectory', 'payment-processing', 'video-platform', 'youtube-trending-analysis', 'cipher-engine', ...Object.keys(liveSites), 'project-odysseus']

test('the portrait and project imagery load when scrolled into view', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/', { waitUntil: 'domcontentloaded' })
  for (const [project, caption] of [
    ['kit', null],
    ['coffee', null],
    ['lacquer', null],
    ['education', null],
    ['market', 'Sample orders'],
    ['vision', 'Editorial match photo'],
  ]) {
    const row = page.locator(`.showcase-row[data-showcase="${project}"]`)
    const images = row.getByRole('img')
    await images.first().scrollIntoViewIfNeeded()
    for (const image of await images.all()) {
      await expect.poll(() => image.evaluate((element) => element.naturalWidth)).toBeGreaterThan(0)
    }
    if (caption) await expect(row.locator('figcaption')).toHaveText(caption)
    else await expect(row.locator('figcaption')).toHaveCount(0)
  }
  const portrait = page.getByRole('img', { name: 'Jaydin Morrison in profile' })
  await portrait.scrollIntoViewIfNeeded()
  await expect.poll(() => portrait.evaluate((element) => element.naturalWidth)).toBeGreaterThan(0)
})

test('project diagrams play in view and headings reveal on scroll', async ({ page }) => {
  test.setTimeout(90000)
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.addInitScript(() => Object.defineProperty(navigator, 'deviceMemory', { get: () => 4 }))
  await page.goto('/', { waitUntil: 'domcontentloaded' })

  const heading = page.getByRole('heading', { name: 'Selected projects.' })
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

  await page.goto('/projects', { waitUntil: 'domcontentloaded' })
  const firstCard = page.locator('.project-item').first()
  const bid = firstCard.locator('.diagram-bid').first()
  await page.locator('.project-item').last().scrollIntoViewIfNeeded()
  await expect(bid).toHaveCSS('animation-name', 'none')
  await firstCard.scrollIntoViewIfNeeded()
  await page.locator('.project-gallery').hover({ position: { x: 40, y: 100 } })
  await page.evaluate(() => window.addEventListener('wheel', (event) => {
    document.documentElement.dataset.wheelIntercepted = String(event.defaultPrevented)
  }, { once: true }))
  const beforeScroll = await page.evaluate(() => window.scrollY)
  await page.mouse.wheel(0, 190)
  await expect(page.locator('html')).toHaveAttribute('data-wheel-intercepted', 'false')
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(beforeScroll)
  // The wheel check may consume the one-shot animation. Rearm it offscreen.
  const figure = firstCard.locator('.project-visual')
  await page.locator('.project-item').last().evaluate((card) => card.scrollIntoView({ block: 'center', behavior: 'instant' }))
  await expect(figure).not.toBeInViewport()
  await expect(figure).not.toHaveAttribute('data-visual-active', 'true')
  await expect(bid).toHaveCSS('animation-name', 'none')
  await figure.evaluate((element) => element.scrollIntoView({ block: 'center', behavior: 'instant' }))
  await expect(bid).toHaveCSS('animation-name', 'bid-depth')
  const isContracting = (bar) => {
    const transform = getComputedStyle(bar).transform
    return transform !== 'none' && new DOMMatrixReadOnly(transform).a < 0.99
  }
  await expect.poll(() => bid.evaluate(isContracting), { intervals: [50, 100, 200] }).toBe(true)
  await expect(page.getByRole('button', { name: /^(pause|play) /iu })).toHaveCount(0)

  await page.emulateMedia({ reducedMotion: 'reduce' })
  await expect(bid).toHaveCSS('animation-name', 'none')

  // Navigate with motion disabled, then enable it only once the diagram is in view.
  await firstCard.getByRole('link', { name: /case study/iu }).click()
  await expect(page).toHaveURL(/\/projects\/order-matching-engine$/u)
  const detailFigure = page.locator('.project-visual')
  const detailBid = detailFigure.locator('.diagram-bid').first()
  await detailFigure.evaluate((element) => element.scrollIntoView({ block: 'center', behavior: 'instant' }))
  await expect(detailFigure).toHaveAttribute('data-visual-active', 'true')
  await expect(detailBid).toHaveCSS('animation-name', 'none')
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await expect(detailBid).toHaveCSS('animation-name', 'bid-depth')
  await expect.poll(() => detailBid.evaluate(isContracting), { intervals: [50, 100, 200] }).toBe(true)
  await expect(page.getByRole('button', { name: /^(pause|play) /iu })).toHaveCount(0)
})

test('websites show real screenshots and verified links', async ({ page, request }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.addInitScript(() => Object.defineProperty(navigator, 'deviceMemory', { get: () => 4 }))
  await page.goto('/projects', { waitUntil: 'domcontentloaded' })
  await page.getByRole('button', { name: 'Websites', exact: true }).click()
  await expect(page.locator('.project-item')).toHaveCount(Object.keys(liveSites).length + 1)
  const siteCaptures = page.locator('.project-gallery .archive-site-capture img')
  await expect(siteCaptures).toHaveCount(Object.keys(liveSites).length + 1)
  for (const img of await siteCaptures.all()) {
    await img.scrollIntoViewIfNeeded()
    await expect.poll(() => img.evaluate((el) => el.naturalWidth)).toBeGreaterThan(0)
  }
  await expect(page.getByRole('link', { name: 'Open live site: The Kit Locker' })).toHaveAttribute('href', liveSites['the-kit-locker'])
  for (const [slug, site] of Object.entries(liveSites)) {
    const route = `/projects/${slug}`
    await expect(page.locator(`.project-gallery a[href='${route}']`)).toHaveCount(1)
    const html = await (await request.get(route)).text()
    expect(html).toContain(`href="${site}"`)
  }
  await page.getByRole('link', { name: 'Read The Kit Locker case study' }).click()
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('The Kit Locker')
  await expect(page.locator('.detail-feature [data-laptop-frame] img')).toHaveCount(1)
  const walkthrough = page.getByRole('region', { name: 'Interface walkthrough' })
  await expect(walkthrough.locator('figcaption')).toHaveCount(2)
  await expect(walkthrough.getByText('Both paths stay visible')).toBeVisible()
  for (const preview of await walkthrough.getByRole('img').all()) {
    await preview.scrollIntoViewIfNeeded()
    await expect.poll(() => preview.evaluate((image) => image.naturalWidth)).toBeGreaterThan(0)
  }
  await expect(page.getByRole('link', { name: 'Open live site' })).toHaveAttribute('href', liveSites['the-kit-locker'])
  await expect(page.getByRole('link', { name: /view source/iu })).toHaveCount(0)
  await page.goto('/projects/wby-games', { waitUntil: 'domcontentloaded' })
  await expect(page.getByRole('link', { name: 'Open live site' })).toHaveAttribute('href', liveSites['wby-games'])
  await expect(page.getByRole('link', { name: /view source/iu })).toHaveCount(0)
})

test('homepage navigation, project filters, details, services, and enquiry links', async ({ page }) => {
  const errors = []
  page.on('pageerror', (error) => errors.push(error.message))
  page.on('console', (message) => { if (message.type() === 'error') errors.push(message.text()) })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/', { waitUntil: 'domcontentloaded' })
  await expect(page.getByRole('heading', { level: 1 })).toHaveAccessibleName('I build digital products and intelligent systems.')
  await expect(page.locator('#about').getByRole('img', { name: 'Jaydin Morrison in profile' })).toBeVisible()
  await page.keyboard.press('Tab')
  await expect(page.getByRole('link', { name: 'Skip to content' })).toBeFocused()
  await page.keyboard.press('Enter')
  await expect(page.locator('main')).toBeFocused()
  await page.getByRole('link', { name: 'View work' }).click()
  await expect(page).toHaveURL(/#projects$/)
  await page.getByRole('link', { name: /View all projects/iu }).click()
  await expect(page).toHaveURL(/\/projects$/u)
  const gallery = page.locator('.project-gallery')
  await expect(gallery).toHaveCSS('display', 'grid')
  await expect(gallery).toHaveCSS('overflow-x', 'visible')
  expect(await gallery.evaluate((element) => element.scrollWidth)).toBe(await gallery.evaluate((element) => element.clientWidth))
  await page.getByRole('button', { name: 'Fintech' }).click()
  await expect(page.locator('.project-item')).toHaveCount(2)
  await page.getByRole('link', { name: /read the portfolio simulation/iu }).click()
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Portfolio Simulation Engine')
  await expect(page.getByRole('link', { name: 'Launch app' })).toHaveAttribute('href', 'https://portfolio-simulation-j6r3.vercel.app/')
  await expect(page.getByRole('link', { name: /view source/iu })).toHaveCount(0)
  await page.getByRole('link', { name: /next case study/iu }).click()
  await expect(page.getByRole('link', { name: /open live preview/iu })).toHaveAttribute('href', 'https://trajectory-eta-nine.vercel.app/')
  await page.getByRole('link', { name: 'All projects' }).click()
  await expect(page).toHaveURL(/\/projects$/u)
  await page.getByRole('link', { name: 'Capabilities', exact: true }).click()
  await expect(page).toHaveURL(/#services$/)
  for (const service of await page.locator('.studio-service-card').all()) {
    await expect(service.getByRole('link', { name: /discuss this service/iu })).toHaveAttribute('href', /^\/\?service=[a-z]+#project-brief$/u)
    await expect(service.locator('li')).toHaveCount(3)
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
  const automation = page.locator('.studio-service-card').filter({ hasText: 'Business automation' })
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
      expect(await page.evaluate(()=>document.documentElement.scrollWidth), 'Viewport '+width).toBe(width)
      for(const line of await page.locator('.hero-line > span').all()) {
        const box=await line.boundingBox()
        expect(box.x+box.width).toBeLessThanOrEqual(width+.5)
      }
    }
    await page.setViewportSize({ width: 390, height: 844 })
    await page.screenshot({ path: testInfo.outputPath('mobile.png'), animations: 'disabled' })
    await page.setViewportSize({ width: 320, height: 568 })
    await expect(page.getByRole('link', {name:'View work'})).toBeInViewport()
    await page.setViewportSize({ width: 390, height: 844 })
    const menu = page.getByRole('button', { name: 'Open menu' })
    await menu.click()
    await page.keyboard.press('Escape')
    await expect(menu).toBeFocused()
    await menu.click()
    await page.getByRole('navigation', { name: 'Mobile navigation' }).getByRole('link', { name: 'Work' }).click()
    await expect(page).toHaveURL(/#projects$/)
    await expect(page.getByRole('navigation', { name: 'Mobile navigation' })).toBeHidden()
    await expect(page.getByRole('heading', { name: 'Selected projects.' })).toBeInViewport()
  } finally {
    await page.close()
  }
})

test('hero artwork loads and reacts to desktop pointer movement', async ({ page }, testInfo) => {
  await page.setViewportSize({width:1440,height:900})
  await page.emulateMedia({reducedMotion:'no-preference'})
  await page.goto('/',{waitUntil:'domcontentloaded'})
  const stage=page.locator('.creative-stage')
  await expect(stage).toHaveAttribute('data-motion-state','running')
  const artwork = stage.locator('.sculpture-still')
  await expect.poll(() => artwork.evaluate(image => image.naturalWidth)).toBeGreaterThan(0)
  await expect(artwork).toHaveAttribute('src', /editorial-globe\.webp/u)
  await page.mouse.move(1050,240)
  await expect.poll(()=>stage.evaluate(element=>element.style.getPropertyValue('--scene-x'))).not.toBe('')
  const x=await stage.evaluate(element=>element.style.getPropertyValue('--scene-x'))
  await page.mouse.move(1250,400)
  await expect.poll(()=>stage.evaluate(element=>element.style.getPropertyValue('--scene-x'))).not.toBe(x)
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(1440)
  await page.screenshot({path:testInfo.outputPath('creative-desktop.png'),animations:'disabled'})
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

test('selected work links to six featured projects and a complete archive', async ({page},testInfo)=>{
  await page.setViewportSize({width:1440,height:900})
  await page.emulateMedia({reducedMotion:'reduce'})
  await page.goto('/#projects',{waitUntil:'domcontentloaded'})
  const rows=page.locator('.showcase-row')
  await expect(rows).toHaveCount(6)
  await expect(rows.nth(0).locator('h3')).toHaveText('The Kit Locker')
  await expect(rows.nth(1).locator('h3')).toHaveText('CoffFREE')
  await expect(rows.nth(2).locator('h3')).toHaveText('Maison Lacquer')
  await expect(rows.nth(3).locator('h3')).toHaveText('Project Odysseus')
  await expect(rows.nth(4).locator('h3')).toHaveText('Order Matching Engine')
  await expect(rows.nth(5).locator('h3')).toHaveText('FootballEngineering')
  await expect(rows.nth(0).getByRole('link',{name:'Launch site'})).toHaveAttribute('href','https://kitroom-beta.vercel.app/')
  await expect(rows.nth(5).getByRole('link',{name:'Case study'})).toHaveAttribute('href','/projects/footballengineering')
  await expect(rows.nth(5).getByRole('link',{name:/source/iu})).toHaveCount(0)
  await expect(rows.nth(3).getByRole('link',{name:'Launch site'})).toHaveAttribute('href','https://projectodysseus.live/')
  await expect(page.locator('.lab-panel,.architecture-section,.featured-track')).toHaveCount(0)
  await expect(page.locator('.reading-progress')).toBeHidden()
  await page.screenshot({path:testInfo.outputPath('creative-work.png'),animations:'disabled'})
  await rows.nth(5).getByRole('link',{name:'Case study'}).click()
  await expect(page.getByRole('heading',{level:1})).toHaveText('FootballEngineering')
  await expect(page.locator('.detail-status')).toContainText('In development')
  await expect(page.locator('.creative-detail-output img')).toBeVisible()
  await expect(page.locator('.case-experiment')).toHaveCount(0)
  await page.getByRole('link',{name:'All projects'}).click()
  await expect(page).toHaveURL(/\/projects$/u)
  await page.getByRole('button',{name:'AI & Vision',exact:true}).click()
  await expect(page.locator('.project-item')).toHaveCount(1)
  await page.goto('/#stack',{waitUntil:'domcontentloaded'})
  await page.getByRole('tab',{name:/backend development/iu}).click()
  await expect(page.getByRole('tabpanel').locator('.network-active text')).toHaveText('API')
  await expect(page.getByRole('tabpanel').locator('.network-node[r="19"]')).toHaveCount(6)
  await page.setViewportSize({width:390,height:844})
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(390)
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
  await expect(stage.locator('.scene-object')).toHaveCSS('animation-name', 'creative-float')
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
    await expect(page.locator('.hero-line > span').first()).toHaveCSS('animation-name', 'creative-rise')
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
    await expect(page.getByRole('link', { name: 'View work' })).toBeVisible()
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


test('creative showcase and archive fit mobile without hiding overflowing content', async({page},testInfo)=>{
  await page.emulateMedia({reducedMotion:'reduce'})
  for(const width of [320,390,768]){
    await page.setViewportSize({width,height:844})
    await page.goto('/#projects',{waitUntil:'domcontentloaded'})
    const rows=page.locator('.showcase-row')
    await expect(rows).toHaveCount(6)
    await expect(rows.locator('[data-laptop-frame] img')).toHaveCount(6)
    expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(width)
    for(const row of await rows.all()){
      const box=await row.boundingBox()
      expect(box.x+box.width).toBeLessThanOrEqual(width+.5)
    }
    await page.getByRole('link',{name:/View all projects/iu}).click()
    await expect(page).toHaveURL(/\/projects$/u)
    expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(width)
    await expect(page.locator('.project-item')).toHaveCount(slugs.length)
  }
  await page.setViewportSize({width:320,height:640})
  await page.goto('/',{waitUntil:'domcontentloaded'})
  await expect(page.getByRole('link', { name: 'View work' })).toBeInViewport()
  await page.setViewportSize({width:390,height:844})
  await page.screenshot({path:testInfo.outputPath('creative-mobile.png'),animations:'disabled'})
})


test('standalone applications are linked from featured work, archive and case studies', async ({page})=>{
  await page.emulateMedia({reducedMotion:'reduce'})
  const apps={"order-matching-engine":"https://order-matching-engine-1bhw.vercel.app/","portfolio-simulation":"https://portfolio-simulation-j6r3.vercel.app/","youtube-trending-analysis":"https://youtubetrending-ten.vercel.app/"}
  await page.goto('/#projects',{waitUntil:'domcontentloaded'})
  const orderRow=page.locator('.showcase-row').filter({has:page.locator('a[href="/projects/order-matching-engine"]')})
  await expect(orderRow.getByRole('link',{name:'Launch app'})).toHaveAttribute('href',apps['order-matching-engine'])
  await expect(orderRow.getByRole('link',{name:'Launch app'})).toHaveAttribute('target','_blank')
  await page.goto('/projects',{waitUntil:'domcontentloaded'})
  for(const [slug,url] of Object.entries(apps)){
    await expect(page.locator('.project-item[data-project="'+slug+'"]').getByRole('link',{name:/Launch app/})).toHaveAttribute('href',url)
  }
  for(const [slug,url] of Object.entries(apps)){
    await page.goto('/projects/'+slug,{waitUntil:'domcontentloaded'})
    await expect(page.getByRole('link',{name:'Launch app'})).toHaveAttribute('href',url)
    await expect(page.getByRole('link',{name:/view source/iu})).toHaveCount(0)
  }
})


test('premium showcase motion reveals artwork, changes depth and responds to a real mouse', async ({page},testInfo)=>{
  await page.setViewportSize({width:1440,height:900})
  await page.emulateMedia({reducedMotion:'no-preference'})
  await page.goto('/',{waitUntil:'domcontentloaded'})
  await expect(page.locator('[data-motion-engine="ready"]')).toHaveCount(1)
  const row=page.locator('.showcase-row[data-showcase="kit"]')
  await row.evaluate(element=>element.scrollIntoView({block:'center',behavior:'instant'}))
  await expect(row).toHaveAttribute('data-motion-reveal','complete')
  const mask=row.locator('[data-showcase-reveal]')
  await expect(mask).toHaveCSS('clip-path','none')
  const depth=row.locator('[data-showcase-art]')
  const before=await depth.evaluate(element=>getComputedStyle(element).transform)
  await page.evaluate(()=>window.scrollBy(0,115))
  await expect.poll(()=>depth.evaluate(element=>getComputedStyle(element).transform)).not.toBe(before)
  const bounds=await row.boundingBox()
  await page.mouse.move(bounds.x+bounds.width*.72,bounds.y+bounds.height*.45)
  await expect(row).toHaveAttribute('data-spotlight','active')
  const light=await row.evaluate(element=>element.style.getPropertyValue('--spot-x'))
  await page.mouse.move(bounds.x+bounds.width*.82,bounds.y+bounds.height*.45)
  await expect.poll(()=>row.evaluate(element=>element.style.getPropertyValue('--spot-x'))).not.toBe(light)
  const laptop = row.locator('[data-laptop-frame]')
  const hardware = laptop.locator('[data-laptop-hardware]')
  await laptop.hover()
  await expect(hardware).not.toHaveCSS('transform', 'none')
  const button=row.getByRole('link',{name:'Case study'})
  await button.hover({position:{x:8,y:8}})
  await expect(button).toHaveAttribute('data-magnet-active','true')
  await expect.poll(()=>button.evaluate(element=>element.style.getPropertyValue('--magnet-x'))).not.toBe('')
  await page.mouse.move(4,4)
  await expect(row).not.toHaveAttribute('data-spotlight','active')
  await expect(button).not.toHaveAttribute('data-magnet-active','true')
  await expect(hardware).toHaveCSS('transform', 'none')
  await page.screenshot({path:testInfo.outputPath('premium-showcase.png'),animations:'disabled'})
  const second=page.locator('.showcase-row[data-showcase="market"]')
  await second.evaluate(element=>element.scrollIntoView({block:'center',behavior:'instant'}))
  await expect(second).toHaveAttribute('data-motion-reveal','complete')
  await page.emulateMedia({reducedMotion:'reduce'})
  await expect(row.locator('[data-showcase-art]')).toHaveCSS('transform','none')
  await expect(row.locator('[data-showcase-reveal]')).toHaveCSS('clip-path','none')
  await expect(button).toHaveCSS('translate','none')
  await expect(page.locator('.reading-progress')).toBeHidden()
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(1440)
})

test('laptop lid opens on native scroll on a touch viewport and honours reduced motion', async ({ browser }) => {
  const page = await browser.newPage({
    viewport: { width: 390, height: 844 },
    hasTouch: true,
    isMobile: true,
    reducedMotion: 'no-preference',
  })
  try {
    await page.goto('/', { waitUntil: 'domcontentloaded' })
    await expect(page.locator('[data-motion-engine="ready"]')).toHaveCount(1)
    const laptop = page.locator('.showcase-row').first().locator('[data-laptop-frame]')
    const lid = laptop.locator('[data-laptop-lid]')
    const pose = laptop.locator('[data-laptop-pose]')
    const scrollToPosition = (fraction) => laptop.evaluate((element, progress) => {
      const documentTop = element.getBoundingClientRect().top + window.scrollY
      window.scrollTo({ top: documentTop - window.innerHeight * progress, behavior: 'instant' })
    }, fraction)
    await scrollToPosition(.88)
    const lidPitch = () => lid.evaluate((element) => {
      const transform = getComputedStyle(element).transform
      return transform === 'none' ? 0 : Math.abs(new DOMMatrixReadOnly(transform).m23)
    })
    await expect.poll(lidPitch).toBeGreaterThan(.25)
    await scrollToPosition(.28)
    await expect.poll(lidPitch).toBeCloseTo(0, 2)
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await scrollToPosition(.88)
    await expect(lid).toHaveCSS('transform', 'none')
    await expect(pose).toHaveCSS('transform', 'none')
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390)
  } finally {
    await page.close()
  }
})

test('shared-title project transitions complete and ordinary navigation remains available', async ({page})=>{
  await page.emulateMedia({reducedMotion:'no-preference'})
  await page.addInitScript(()=>{
    if(typeof document.startViewTransition!=='function')return
    const original=document.startViewTransition.bind(document)
    document.startViewTransition=(callback)=>{
      document.documentElement.dataset.transitionCalls=String(Number(document.documentElement.dataset.transitionCalls||0)+1)
      document.documentElement.dataset.sharedAtStart=document.documentElement.dataset.routeShared||'none'
      return original(callback)
    }
  })
  await page.goto('/#projects',{waitUntil:'domcontentloaded'})
  const supported=await page.evaluate(()=>typeof document.startViewTransition==='function')
  await page.locator('.showcase-row[data-showcase="vision"]').getByRole('link',{name:'Case study'}).click()
  await expect(page).toHaveURL(/\/projects\/footballengineering$/u)
  await expect(page.getByRole('heading',{level:1})).toHaveText('FootballEngineering')
  if(supported){
    await expect(page.locator('html')).toHaveAttribute('data-transition-calls','1')
    await expect(page.locator('html')).toHaveAttribute('data-shared-at-start','title')
    await expect(page.locator('html')).not.toHaveAttribute('data-route-motion',/outgoing|incoming/u)
  }
  await page.emulateMedia({reducedMotion:'reduce'})
  await page.getByRole('link',{name:/next case study/i}).click()
  await expect(page).not.toHaveURL(/\/projects\/footballengineering$/u)
  if(supported)await expect(page.locator('html')).toHaveAttribute('data-transition-calls','1')
  await expect(page.locator('html')).not.toHaveAttribute('data-route-motion',/outgoing|incoming/u)
})


test('five bespoke case studies preserve links and expose evidence and keyboard-operated system walkthroughs', async ({page},testInfo)=>{
  test.setTimeout(90000)
  await page.emulateMedia({reducedMotion:'reduce'})
  const cases=[
    ['order-matching-engine','market','https://order-matching-engine-1bhw.vercel.app/','Launch app'],
    ['portfolio-simulation','risk','https://portfolio-simulation-j6r3.vercel.app/','Launch app'],
    ['footballengineering','vision',null,null],
    ['youtube-trending-analysis','analytics','https://youtubetrending-ten.vercel.app/','Launch app'],
    ['project-odysseus','education','https://projectodysseus.live/','Open live site'],
  ]
  for(const [slug,style,url,link] of cases){
    await page.setViewportSize({width:1440,height:900})
    await page.goto('/projects/'+slug,{waitUntil:'domcontentloaded'})
    await expect(page.locator('main')).toHaveAttribute('data-case-style',style)
    await expect(page.getByRole('heading',{level:1})).toHaveCount(1)
    if(link) await expect(page.getByRole('link',{name:link,exact:true})).toHaveAttribute('href',url)
    await expect(page.getByRole('link',{name:/view source/iu})).toHaveCount(0)
    await expect(page.locator('.case-opening [data-laptop-frame] img')).toHaveCount(1)
    await expect(page.locator('.case-system-diagram .project-visual')).toHaveCount(1)
    await expect(page.locator('.case-pipeline-stages li')).toHaveCount(4)
    const stage=page.locator('.case-pipeline-stages button').nth(2)
    await stage.focus()
    await stage.press('Enter')
    await expect(stage).toHaveAttribute('aria-pressed','true')
    await expect(page.locator('.case-pipeline')).toHaveAttribute('data-active-stage','2')
    await expect(page.locator('.case-pipeline-focus')).toContainText(await stage.locator('strong').textContent())
    await expect(page.locator('.case-evidence')).toBeVisible()
    await expect(page.locator('.case-scope')).toBeVisible()
    expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(1440)
    for(const width of [320,390,768]){
      await page.setViewportSize({width,height:844})
      await page.evaluate(()=>document.fonts.ready)
      const layout=await page.evaluate(()=>({
        scrollWidth:document.documentElement.scrollWidth,
        offenders:[...document.querySelectorAll('main *')].filter(element=>{
          const rect=element.getBoundingClientRect()
          return rect.width>0 && rect.right>window.innerWidth+1
        }).slice(0,12).map(element=>({tag:element.tagName,className:element.getAttribute('class'),right:Math.round(element.getBoundingClientRect().right)})),
      }))
      expect(layout.scrollWidth,'case '+slug+' at '+width+' '+JSON.stringify(layout.offenders)).toBe(width)
      const box=await page.locator('.case-opening').boundingBox()
      expect(box.x+box.width).toBeLessThanOrEqual(width+.5)
    }
    await page.setViewportSize({width:1440,height:900})
    await page.evaluate(()=>window.scrollTo(0,0))
    await page.screenshot({path:testInfo.outputPath('case-'+style+'.png'),animations:'disabled'})
  }
  await page.goto('/projects/youtube-trending-analysis',{waitUntil:'domcontentloaded'})
  await expect(page.locator('.case-data-chart li')).toHaveCount(7)
  await expect(page.locator('.case-data-summary')).toContainText('1,398')
  await expect(page.locator('.case-data-chart')).toContainText('14 Nov')
  await expect(page.locator('.case-data-chart')).toContainText('20 Nov')
  await page.goto('/projects/footballengineering',{waitUntil:'domcontentloaded'})
  await expect(page.locator('.case-football-output img')).toBeVisible()
  await expect(page.locator('.case-scope')).toContainText('not a live dashboard')
  await page.goto('/projects/the-kit-locker',{waitUntil:'domcontentloaded'})
  await expect(page.locator('.case-opening')).toHaveCount(0)
  await expect(page.getByRole('region',{name:'Interface walkthrough'})).toBeVisible()
})

test('case walkthrough animation follows viewport and honours reduced motion', async ({page})=>{
  await page.setViewportSize({width:1440,height:900})
  await page.emulateMedia({reducedMotion:'no-preference'})
  await page.goto('/projects/order-matching-engine',{waitUntil:'domcontentloaded'})
  const pipeline=page.locator('.case-pipeline')
  await pipeline.evaluate(element=>element.scrollIntoView({block:'center',behavior:'instant'}))
  await expect(pipeline).toHaveAttribute('data-flow-visible','true')
  await expect(pipeline.locator('.case-pipeline-stages li').first()).toHaveCSS('animation-name','case-stage-in')
  await page.emulateMedia({reducedMotion:'reduce'})
  await expect(pipeline.locator('.case-pipeline-stages li').first()).toHaveCSS('animation-name','none')
})


test('production metadata, structured data and share assets cover all public routes', async ({page,request})=>{
  await page.emulateMedia({reducedMotion:'reduce'})
  const origin='https://jaydinmorrison.vercel.app'
  for(const path of ['/', '/projects', '/projects/order-matching-engine','/projects/youtube-trending-analysis']){
    const response=await page.goto(path,{waitUntil:'domcontentloaded'})
    expect(response.ok()).toBe(true)
    expect(new URL(await page.locator('link[rel="canonical"]').getAttribute('href')).href).toBe(new URL(path,origin).href)
    await expect(page.locator('meta[property="og:title"]')).toHaveAttribute('content',/\S/u)
    await expect(page.locator('meta[property="og:description"]')).toHaveAttribute('content',/\S/u)
    await expect(page.locator('meta[property="og:image"]')).toHaveAttribute('content',/^https:\/\//u)
    await expect(page.locator('meta[name="twitter:card"]')).toHaveAttribute('content','summary_large_image')
    await expect(page.locator('meta[name="twitter:image"]')).toHaveAttribute('content',/^https:\/\//u)
    const schema=await page.locator('script[type="application/ld+json"]').allTextContents()
    expect(schema.length).toBeGreaterThan(0)
    for(const entry of schema)expect(JSON.parse(entry)['@context']).toBe('https://schema.org')
    if(path.startsWith('/projects/')){
      const image=await request.get('/share/'+path.split('/').at(-1))
      expect(image.ok()).toBe(true)
      expect(image.headers()['content-type']).toContain('image/png')
      expect((await image.body()).length).toBeGreaterThan(10000)
      await expect(page.locator('meta[name="twitter:image"]')).toHaveAttribute('content',origin+'/share/'+path.split('/').at(-1))
    }
    const headers=response.headers()
    expect(headers['x-content-type-options']).toBe('nosniff')
    expect(headers['referrer-policy']).toBe('strict-origin-when-cross-origin')
    expect(headers['x-frame-options']).toBe('SAMEORIGIN')
    expect(headers['permissions-policy']).toContain('camera=()')
    expect(headers['x-powered-by']).toBeUndefined()
  }
  expect((await request.get('/share/unknown')).status()).toBe(404)
})

test('initial reduced motion avoids loading scroll choreography and can be re-enabled', async ({page})=>{
  await page.emulateMedia({reducedMotion:'reduce'})
  await page.goto('/',{waitUntil:'domcontentloaded'})
  await expect(page.locator('[data-motion-engine="reduced"]')).toHaveCount(1)
  await expect(page.locator('.reading-progress')).toBeHidden()
  await expect(page.getByRole('heading',{level:1})).toBeVisible()
  await page.emulateMedia({reducedMotion:'no-preference'})
  await expect(page.locator('[data-motion-engine="ready"]')).toHaveCount(1)
})


test('archive title links match visible labels, omit source code links and retain card navigation', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/projects', { waitUntil: 'domcontentloaded' })
  await expect(page.locator('.wordmark')).toHaveAccessibleName('JM/ — Jaydin Morrison home')
  const card = page.locator('.project-item[data-project="order-matching-engine"]')
  const title = card.getByRole('link', { name: 'Read the Order Matching Engine case study' })
  await expect(title).toHaveText('Order Matching Engine')
  await expect(card.getByRole('link', { name: 'Launch app: Order Matching Engine' })).toHaveAttribute('href', 'https://order-matching-engine-1bhw.vercel.app/')
  await expect(page.locator('.project-item[data-project="payment-processing"] .project-external')).toHaveCount(0)
  await expect(page.getByRole('link', { name: /source code/iu })).toHaveCount(0)
  const diagram = card.locator('.project-visual')
  await diagram.scrollIntoViewIfNeeded()
  const bounds = await diagram.boundingBox()
  expect(bounds).not.toBeNull()
  await page.mouse.click(bounds.x + bounds.width / 2, bounds.y + bounds.height / 2)
  await expect(page).toHaveURL(/\/projects\/order-matching-engine$/u)
})


test('FootballEngineering uses meaningful word breaks at desktop and narrow widths',async ({page})=>{
  await page.emulateMedia({reducedMotion:'reduce'})
  await page.goto('/projects/footballengineering',{waitUntil:'domcontentloaded'})
  const heading=page.getByRole('heading',{level:1})
  await expect(heading).toHaveText('FootballEngineering')
  await page.evaluate(()=>document.fonts.ready)
  for(const width of [320,390,768,1440]){
    await page.setViewportSize({width,height:900})
    const words=await heading.locator('.case-title-word').evaluateAll(nodes=>nodes.map(node=>{
      const range=document.createRange()
      range.selectNodeContents(node)
      return {rects:range.getClientRects().length,right:range.getBoundingClientRect().right}
    }))
    expect(words.length).toBe(2)
    for(const word of words){
      expect(word.rects,'word must not split at '+width).toBe(1)
      expect(word.right).toBeLessThanOrEqual(width)
    }
    expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(width)
  }
})

test('archive uses lightweight scroll progress without GSAP choreography',async ({page})=>{
  await page.setViewportSize({width:1440,height:900})
  await page.emulateMedia({reducedMotion:'no-preference'})
  await page.goto('/projects',{waitUntil:'domcontentloaded'})
  await expect(page.locator('[data-motion-engine="native"]')).toHaveCount(1)
  await page.evaluate(()=>window.scrollTo(0,400))
  await expect.poll(()=>page.locator('.reading-progress').evaluate(node=>node.style.transform)).not.toBe('scaleX(0)')
  await page.emulateMedia({reducedMotion:'reduce'})
  await expect(page.locator('[data-motion-engine="reduced"]')).toHaveCount(1)
  await expect(page.locator('.reading-progress')).toBeHidden()
  await page.getByRole('button',{name:'Fintech',exact:true}).click()
  await expect(page.locator('.project-item')).toHaveCount(2)
})
