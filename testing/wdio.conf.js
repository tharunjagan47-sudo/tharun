require('dotenv').config()

exports.config = {
  runner: 'local',
  hostname: process.env.APPIUM_HOST || '127.0.0.1',
  port: Number(process.env.APPIUM_PORT || 4723),
  path: '/',
  specs: ['./tests/android/**/*.test.js'],
  maxInstances: 1,
  capabilities: [
    {
      platformName: 'Android',
      'appium:automationName': 'UiAutomator2',
      'appium:deviceName': process.env.ANDROID_UDID || 'AndroidDevice',
      'appium:udid': process.env.ANDROID_UDID || undefined,
      'appium:appPackage': process.env.ANDROID_APP_PACKAGE || 'com.simats.diawell123',
      'appium:appActivity': process.env.ANDROID_APP_ACTIVITY || 'com.simats.diawell123.MainActivity',
      'appium:noReset': true,
      'appium:newCommandTimeout': 180,
    },
  ],
  logLevel: 'warn',
  waitforTimeout: 15000,
  connectionRetryTimeout: 90000,
  connectionRetryCount: 2,
  framework: 'mocha',
  reporters: ['spec'],
  mochaOpts: {
    ui: 'bdd',
    timeout: 90000,
  },
}
