const BasePage = require('./BasePage')

class DietAndReportsPage extends BasePage {
  async openDietPlan() {
    await this.open('/app/diet')
  }

  async openFoodLog() {
    await this.open('/app/diet/log')
  }

  async openExploreFood() {
    await this.open('/app/diet/explore')
  }

  async openActivity(query = '') {
    await this.open(`/app/activity${query}`)
  }

  async openWeeklyReport() {
    await this.open('/app/reports/weekly')
  }

  async openExportReport() {
    await this.open('/app/reports/export')
  }
}

module.exports = DietAndReportsPage
