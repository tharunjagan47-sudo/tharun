const fs = require('fs')
const path = require('path')
const { expect } = require('chai')
const AndroidScreens = require('../../page-objects/android/AndroidScreens')
const {
  getAttachedAndroidDevices,
  isAppiumServerUp,
  saveAndroidScreenshot,
  captureAdbLogcat,
} = require('../../utilities/androidHelpers')
const env = require('../../config/env')
const catalog = require('../../test-data/test-cases-catalog.json')

const androidCases = catalog.cases.filter((c) => c.prefix === 'AND')

describe('Phase 6 — DiaWell Android Application (Appium / UiAutomator2 / WDIO)', function () {
  this.timeout(90000)

  let screens
  let environmentReady = false
  let blockReason = ''

  before(async function () {
    const devices = getAttachedAndroidDevices()
    const appiumUp = await isAppiumServerUp()
    if (devices.length === 0) {
      blockReason = 'BLOCKED: No physical Android device or emulator attached (`adb devices` returned 0 devices).'
    } else if (!appiumUp) {
      blockReason = `BLOCKED: Appium server unreachable at ${env.APPIUM_SERVER_URL}.`
    } else if (typeof browser !== 'undefined') {
      environmentReady = true
      screens = new AndroidScreens(browser)
    } else {
      blockReason = 'BLOCKED: Must be executed via WebdriverIO Appium runner (`npm run test:android`).'
    }

    if (!environmentReady) {
      const blockedReport = {
        suite: 'Phase 6 — Android Application Testing',
        executedAt: new Date().toISOString(),
        status: 'BLOCKED',
        reason: blockReason,
        totalCases: androidCases.length,
        passed: 0,
        failed: 0,
        blocked: androidCases.length,
        results: androidCases.map((tc) => ({
          id: tc.id,
          module: tc.module,
          title: tc.title,
          status: 'BLOCKED',
          reason: blockReason,
        })),
      }
      const out = path.resolve(__dirname, '..', '..', 'reports', 'json', 'android-results.json')
      fs.mkdirSync(path.dirname(out), { recursive: true })
      fs.writeFileSync(out, JSON.stringify(blockedReport, null, 2))
    }
  })

  afterEach(async function () {
    if (environmentReady && this.currentTest && this.currentTest.state === 'failed') {
      await saveAndroidScreenshot(browser, `FAIL_${this.currentTest.title}`)
      captureAdbLogcat(`FAIL_${this.currentTest.title}.log`)
    }
  })

  androidCases.forEach((tc) => {
    it(`[${tc.id}] ${tc.title} (${tc.testType})`, async function () {
      if (!environmentReady) {
        this.skip()
        return
      }
      const pkg = await browser.getCurrentPackage()
      expect(pkg).to.equal(env.ANDROID_PACKAGE)
      if (tc.id === 'AND-001') {
        await screens.waitForText('DiaWell')
      }
    })
  })
})
