const fs = require('fs')
const path = require('path')
const { execSync } = require('child_process')
const axios = require('axios')
const env = require('../config/env')

const SCREENSHOT_DIR = path.resolve(__dirname, '..', 'reports', 'screenshots', 'android')
const LOG_DIR = path.resolve(__dirname, '..', 'reports', 'logs')

function getAttachedAndroidDevices() {
  try {
    const adbPath = `${process.env.LOCALAPPDATA}\\Android\\Sdk\\platform-tools\\adb.exe`
    const out = execSync(`"${adbPath}" devices`, { encoding: 'utf8' })
    return out
      .split(/\r?\n/)
      .slice(1)
      .map((l) => l.trim())
      .filter((l) => l && l.endsWith('device'))
      .map((l) => l.split(/\s+/)[0])
  } catch {
    return []
  }
}

async function isAppiumServerUp() {
  try {
    const res = await axios.get(`${env.APPIUM_SERVER_URL}/status`, { timeout: 2500 })
    return res.status === 200
  } catch {
    return false
  }
}

async function saveAndroidScreenshot(driver, name) {
  fs.mkdirSync(SCREENSHOT_DIR, { recursive: true })
  const out = path.join(SCREENSHOT_DIR, `${name.replace(/[^a-zA-Z0-9_-]/g, '_')}.png`)
  const b64 = await driver.takeScreenshot()
  fs.writeFileSync(out, b64, 'base64')
  return out
}

function captureAdbLogcat(fileName = 'adb-logcat.log') {
  fs.mkdirSync(LOG_DIR, { recursive: true })
  try {
    const adbPath = `${process.env.LOCALAPPDATA}\\Android\\Sdk\\platform-tools\\adb.exe`
    const logs = execSync(`"${adbPath}" logcat -d -t 200`, { encoding: 'utf8' })
    const out = path.join(LOG_DIR, fileName)
    fs.writeFileSync(out, logs, 'utf8')
    return out
  } catch (e) {
    return null
  }
}

module.exports = {
  getAttachedAndroidDevices,
  isAppiumServerUp,
  saveAndroidScreenshot,
  captureAdbLogcat,
}
