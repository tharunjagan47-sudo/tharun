const { By, waitForVisible } = require('../../utilities/webDriverFactory')
const BasePage = require('./BasePage')

class DashboardPage extends BasePage {
  get mobileNav() {
    return By.css('nav[aria-label="Mobile Primary Navigation"]')
  }

  async visitHome() {
    await this.open('/app/home')
  }

  async getNavLinksCount() {
    const links = await this.driver.findElements(By.css('a[href^="/app/"]'))
    return links.length
  }

  async isMobileDockVisible() {
    const els = await this.driver.findElements(this.mobileNav)
    if (els.length === 0) return false
    return els[0].isDisplayed()
  }

  async clickQuickButtonByText(text) {
    const btn = await waitForVisible(this.driver, By.xpath(`//button[contains(., '${text}')]`))
    await btn.click()
  }
}

module.exports = DashboardPage
