const { By, waitForVisible } = require('../../utilities/webDriverFactory')
const BasePage = require('./BasePage')

class LoginPage extends BasePage {
  get emailInput() {
    return By.css('input[type="email"], input[name="email"]')
  }

  get passwordInput() {
    return By.css('input[type="password"], input[name="password"]')
  }

  get submitButton() {
    return By.css('button[type="submit"]')
  }

  async visit() {
    await this.open('/login')
    return waitForVisible(this.driver, this.emailInput)
  }

  async enterCredentials(email, password) {
    const emailEl = await waitForVisible(this.driver, this.emailInput)
    await emailEl.clear()
    await emailEl.sendKeys(email)
    const passEl = await waitForVisible(this.driver, this.passwordInput)
    await passEl.clear()
    await passEl.sendKeys(password)
  }

  async submit() {
    const btn = await waitForVisible(this.driver, this.submitButton)
    await btn.click()
  }
}

module.exports = LoginPage
