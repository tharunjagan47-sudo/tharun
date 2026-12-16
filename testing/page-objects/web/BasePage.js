const { By, until, captureScreenshot } = require('../../utilities/webDriverFactory')
const env = require('../../config/env')

class BasePage {
  constructor(driver) {
    this.driver = driver
    this.baseUrl = env.WEB_BASE_URL.replace(/\/$/, '')
  }

  async open(routePath = '/') {
    const url = `${this.baseUrl}${routePath.startsWith('/') ? routePath : `/${routePath}`}`
    await this.driver.get(url)
    await this.waitForBody()
  }

  async waitForBody(timeout = 12000) {
    await this.driver.wait(until.elementLocated(By.css('body')), timeout)
    await this.driver.wait(async () => {
      const len = await this.driver.executeScript('return (document.body.innerText || "").trim().length')
      return len > 0
    }, timeout)
  }

  async injectAuthenticatedSession(userId = 1, name = 'QA Synthetic Patient', email = env.TEST_USER_EMAIL) {
    await this.open('/login')
    await this.driver.executeScript(
      `
      localStorage.setItem('user_id', arguments[0]);
      localStorage.setItem('diawell_web_onboarding_completed', 'true');
      localStorage.setItem('diawell_web_session', JSON.stringify({
        role: 'patient',
        userId: Number(arguments[0]),
        fullName: arguments[1],
        email: arguments[2],
        onboardingCompleted: true,
        token: 'qa-synthetic-session-token'
      }));
      `,
      String(userId),
      name,
      email,
    )
    await this.open('/app/home')
  }

  async getCurrentUrl() {
    return this.driver.getCurrentUrl()
  }

  async getTitle() {
    return this.driver.getTitle()
  }

  async getBodyText() {
    return this.driver.executeScript('return document.body.innerText || ""')
  }

  async refresh() {
    await this.driver.navigate().refresh()
    await this.waitForBody()
  }

  async back() {
    await this.driver.navigate().back()
    await this.waitForBody()
  }

  async forward() {
    await this.driver.navigate().forward()
    await this.waitForBody()
  }

  async setViewport(width, height) {
    await this.driver.manage().window().setRect({ width, height, x: 0, y: 0 })
  }

  async screenshot(name) {
    return captureScreenshot(this.driver, name)
  }
}

module.exports = BasePage
