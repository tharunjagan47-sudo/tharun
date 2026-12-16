const fs = require('fs')
const path = require('path')
const { Builder, By, until } = require('selenium-webdriver')
const chrome = require('selenium-webdriver/chrome')
const edge = require('selenium-webdriver/edge')
const firefox = require('selenium-webdriver/firefox')
const env = require('../config/env')

const SCREENSHOT_DIR = path.resolve(__dirname, '..', 'reports', 'screenshots', 'web')

async function createWebDriver(browserName = env.BROWSER, headless = env.HEADLESS) {
  const browser = (browserName || 'chrome').toLowerCase()
  const builder = new Builder()

  if (browser === 'edge') {
    const opts = new edge.Options()
    if (headless) opts.addArguments('--headless=new')
    opts.addArguments('--no-sandbox', '--disable-dev-shm-usage', '--window-size=1440,900')
    builder.forBrowser('MicrosoftEdge').setEdgeOptions(opts)
  } else if (browser === 'firefox') {
    const opts = new firefox.Options()
    if (headless) opts.addArguments('-headless')
    builder.forBrowser('firefox').setFirefoxOptions(opts)
  } else {
    const opts = new chrome.Options()
    if (headless) opts.addArguments('--headless=new')
    opts.addArguments('--no-sandbox', '--disable-dev-shm-usage', '--window-size=1440,900')
    builder.forBrowser('chrome').setChromeOptions(opts)
  }

  const driver = await builder.build()
  await driver.manage().setTimeouts({ implicit: 0, pageLoad: 30000, script: 15000 })
  return driver
}

async function waitForVisible(driver, locator, timeout = 12000) {
  const el = await driver.wait(until.elementLocated(locator), timeout)
  await driver.wait(until.elementIsVisible(el), timeout)
  return el
}

async function captureScreenshot(driver, fileName) {
  fs.mkdirSync(SCREENSHOT_DIR, { recursive: true })
  const safeName = fileName.replace(/[^a-zA-Z0-9_-]/g, '_')
  const outFile = path.join(SCREENSHOT_DIR, `${safeName}.png`)
  const b64 = await driver.takeScreenshot()
  fs.writeFileSync(outFile, b64, 'base64')
  return outFile
}

module.exports = { createWebDriver, waitForVisible, captureScreenshot, By, until }
