class AndroidBasePage {
  constructor(driver) {
    this.driver = driver
  }

  async byDesc(desc) {
    return this.driver.$(`~${desc}`)
  }

  async byText(text) {
    return this.driver.$(`android=new UiSelector().textContains("${text}")`)
  }

  async waitForText(text, timeout = 15000) {
    const el = await this.byText(text)
    await el.waitForDisplayed({ timeout })
    return el
  }

  async tapText(text) {
    const el = await this.waitForText(text)
    await el.click()
  }

  async scrollToText(text) {
    return this.driver.$(
      `android=new UiScrollable(new UiSelector().scrollable(true)).scrollIntoView(new UiSelector().textContains("${text}"))`,
    )
  }

  async pressBack() {
    await this.driver.back()
  }
}

module.exports = AndroidBasePage
