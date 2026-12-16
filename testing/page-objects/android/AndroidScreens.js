const AndroidBasePage = require('./AndroidBasePage')

class AndroidScreens extends AndroidBasePage {
  async login(email, password) {
    const inputs = await this.driver.$$('android.widget.EditText')
    if (inputs.length >= 2) {
      await inputs[0].setValue(email)
      await inputs[1].setValue(password)
    }
    await this.tapText('Sign In')
  }

  async openBottomTab(tabLabel) {
    await this.tapText(tabLabel)
  }

  async openStreakDialog() {
    await this.tapText('Streak')
  }

  async openReportsPdfExport() {
    await this.openBottomTab('Reports')
    const pdfBtn = await this.byDesc('Export Report')
    await pdfBtn.click()
  }

  async openActivityScreen() {
    await this.scrollToText('Activity')
    await this.tapText('Walking')
  }
}

module.exports = AndroidScreens
