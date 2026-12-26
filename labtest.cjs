const { chromium } = require('playwright')
;(async () => {
  const b = await chromium.launch({
    executablePath: await (
      await import('@sparticuz/chromium')
    ).default.executablePath(),
    args: [
      '--no-sandbox',
      '--enable-unsafe-swiftshader',
      '--use-angle=swiftshader',
    ],
  })
  const p = await b.newPage({ viewport: { width: 1160, height: 750 } })
  p.on('pageerror', (e) => {
    console.error(e)
    process.exitCode = 1
  })
  await p.goto('file://' + process.cwd() + '/Placilla-1891-V0.13.html')
  await p.click('#diag')
  await p.click('#panel button.main')
  await p.waitForSelector('#lab:not([hidden])')
  const rows = await p.evaluate(() => {
    let box = document.querySelector('#pick')
    return Array.from(box.options, (o) => {
      box.value = o.value
      box.dispatchEvent(new Event('change'))
      return [
        o.text,
        document.querySelector('#status').innerText,
        document.querySelector('#gap').innerText,
        document.querySelector('#shape').innerText,
      ]
    })
  })
  if (rows.length !== 24 || rows.some((a) => a[2].includes('Sin muestra')))
    throw Error('No contact')
  console.log(JSON.stringify(rows))
  await p.selectOption('#pick', '2')
  await p.screenshot({ path: 'Laboratorio-NPC.png' })
  await p.mouse.move(760, 350)
  await p.mouse.down()
  await p.mouse.move(927, 397, { steps: 3 })
  await p.mouse.up()
  await p.mouse.wheel(0, -190)
  await p.click('#mesh')
  await p.click('#feet')
  await p.click('#in')
  await p.click('#out')
  await p.screenshot({ path: 'Apoyo-NPC.png' })
  await p.click('#reset')
  await p.keyboard.press('Escape')
  await p.keyboard.press('Escape')
  await p.waitForSelector('#menu:not([hidden])')
  console.log('LAB OK')
  await b.close()
})().catch((e) => {
  console.error(e)
  process.exit(1)
})
