const { chromium } = require('playwright')
;(async () => {
  let b = await chromium.launch({
    executablePath: await (
      await import('@sparticuz/chromium')
    ).default.executablePath(),
    args: [
      '--no-sandbox',
      '--enable-unsafe-swiftshader',
      '--use-angle=swiftshader',
    ],
  })
  let p = await b.newPage({ viewport: { width: 960, height: 600 } })
  p.on('pageerror', (e) => {
    console.error(e)
    process.exitCode = 1
  })
  p.on('console', (m) => console.log(m.text().slice(0, 300)))
  p.setDefaultTimeout(120000)
  await p.goto('file://' + process.cwd() + '/Placilla-1891-V0.13.html')
  let shot = async (n) => p.screenshot({ path: n + '.jpg' }),
    wait = (n) => p.waitForTimeout(n),
    key = (k) => p.keyboard.press(k),
    report = async () => console.log(await p.locator('body').innerText())
  await p.click('#museum')
  await p.locator('summary').nth(4).click()
  console.log('photo', await p.locator('img').evaluate((i) => i.naturalWidth))
  await p.keyboard.press('Escape')
  await p.click('#options')
  await p.click('#o0')
  await p.click('#o4')
  await key('Escape')
  await p.click('#start')
  await p.click('#panel button.main')
  await key('F3')
  await p.waitForFunction(
    () =>
      document.getElementById('meter').textContent.includes('triángulos') &&
      !document.getElementById('meter').textContent.includes('…'),
    null,
    { timeout: 120000 },
  )
  await shot('opening')
  await report()
  await p.keyboard.down('Shift')
  await p.keyboard.down('w')
  await p.waitForFunction(
    () => document.querySelector('#cue').innerText.includes('Tomás'),
    null,
    { timeout: 120000 },
  )
  await p.keyboard.up('w')
  await p.keyboard.up('Shift')
  await key('e')
  await report()
  await key('m')
  await p.locator('#panel svg').waitFor()
  await report()
  await key('m')
  await wait(500)
  await key('Tab')
  await p.getByText('Diario de campaña').waitFor()
  await report()
  await key('Tab')
  await wait(500)
  await key('Escape')
  await report()
  await p.reload()
  await p.click('#continue')
  await p.waitForFunction(() =>
    document.getElementById('task').textContent.includes('Recoge la carta'),
    null, { timeout: 120000 },
  )
  console.log('RELOAD PASS')
  await b.close()
})()
