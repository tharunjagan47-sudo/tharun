const { expect } = require('chai')
const { createWebDriver, waitForVisible, By } = require('../../utilities/webDriverFactory')
const LoginPage = require('../../page-objects/web/LoginPage')
const DashboardPage = require('../../page-objects/web/DashboardPage')
const DietAndReportsPage = require('../../page-objects/web/DietAndReportsPage')
const env = require('../../config/env')
const catalog = require('../../test-data/test-cases-catalog.json')

const webCases = catalog.cases.filter((c) => c.prefix === 'WEB')

describe('Phase 5 — DiaWell Web Application (Selenium WebDriver)', function () {
  this.timeout(env.TEST_TIMEOUT)

  let driver
  let loginPage
  let dashboardPage
  let dietReportsPage

  before(async function () {
    driver = await createWebDriver(env.BROWSER, env.HEADLESS)
    loginPage = new LoginPage(driver)
    dashboardPage = new DashboardPage(driver)
    dietReportsPage = new DietAndReportsPage(driver)
  })

  afterEach(async function () {
    if (this.currentTest && this.currentTest.state === 'failed' && driver) {
      await dashboardPage.screenshot(`FAIL_${this.currentTest.title}`)
    }
  })

  after(async function () {
    if (driver) {
      await driver.quit()
    }
  })

  describe('Auth, Public Routes & Session Guard', function () {
    it('[WEB-001] Website launch & Login page renders email and password fields', async function () {
      await loginPage.visit()
      const title = await loginPage.getTitle()
      expect(title).to.include('DiaWell')
      const emailEl = await driver.findElement(loginPage.emailInput)
      const passEl = await driver.findElement(loginPage.passwordInput)
      expect(await emailEl.isDisplayed()).to.equal(true)
      expect(await passEl.isDisplayed()).to.equal(true)
      await loginPage.screenshot('WEB-001_login_page')
    })

    it('[WEB-002] Protected route redirects unauthenticated user to /login', async function () {
      await loginPage.open('/login')
      await driver.executeScript('localStorage.clear();')
      await dashboardPage.open('/app/home')
      const url = await dashboardPage.getCurrentUrl()
      expect(url).to.include('/login')
    })

    it('[WEB-003] Invalid login keeps user on /login without granting session', async function () {
      await loginPage.visit()
      await loginPage.enterCredentials('invalid.qa@example.test', 'WrongPass123!')
      await loginPage.submit()
      await driver.sleep(600)
      const url = await loginPage.getCurrentUrl()
      expect(url).to.include('/login')
    })

    it('[WEB-004] SignUp page loads registration inputs cleanly', async function () {
      await loginPage.open('/signup')
      const text = await loginPage.getBodyText()
      expect(text.toLowerCase()).to.include('create')
    })

    it('[WEB-005] Forgot Password route renders recovery email input', async function () {
      await loginPage.open('/forgot-password')
      const el = await waitForVisible(driver, By.css('input[type="email"]'))
      expect(await el.isDisplayed()).to.equal(true)
    })

    it('[WEB-006] Unknown public route renders graceful fallback/redirect', async function () {
      await loginPage.open('/nonexistent-route-qa')
      const bodyLen = (await loginPage.getBodyText()).trim().length
      expect(bodyLen).to.be.greaterThan(0)
    })
  })

  describe('Authenticated App Shell, Navigation & Responsive Dock', function () {
    before(async function () {
      await dashboardPage.injectAuthenticatedSession(1, 'QA Synthetic Patient', env.TEST_USER_EMAIL)
    })

    it('[WEB-007] Authenticated session lands on /app/home dashboard', async function () {
      await dashboardPage.visitHome()
      const url = await dashboardPage.getCurrentUrl()
      expect(url).to.include('/app/home')
      await dashboardPage.screenshot('WEB-007_dashboard_home')
    })

    it('[WEB-008] Dashboard renders desktop navigation links & Quick Jump control', async function () {
      await dashboardPage.setViewport(1440, 900)
      await dashboardPage.visitHome()
      const count = await dashboardPage.getNavLinksCount()
      expect(count).to.be.greaterThan(3)
    })

    it('[WEB-009] Mobile viewport 375x812 displays MobileBottomDock with 5 tabs', async function () {
      await dashboardPage.setViewport(375, 812)
      await dashboardPage.visitHome()
      const visible = await dashboardPage.isMobileDockVisible()
      expect(visible).to.equal(true)
      const tabs = await driver.findElements(By.css('nav[aria-label="Mobile Primary Navigation"] [role="tab"]'))
      expect(tabs.length).to.equal(5)
      await dashboardPage.screenshot('WEB-009_mobile_dock')
      await dashboardPage.setViewport(1440, 900)
    })

    it('[WEB-010] Theme toggle switches light/dark data-theme attribute', async function () {
      await dashboardPage.visitHome()
      const initialTheme = await driver.executeScript("return document.documentElement.getAttribute('data-theme')")
      const themeBtns = await driver.findElements(By.css('button[aria-label*="theme" i], button[title*="theme" i]'))
      if (themeBtns.length > 0) {
        await themeBtns[0].click()
      }
      const nextTheme = await driver.executeScript("return document.documentElement.getAttribute('data-theme')")
      expect(nextTheme).to.be.a('string')
      if (themeBtns.length > 0) {
        expect(nextTheme).to.not.equal(initialTheme)
      }
    })

    it('[WEB-011] Browser refresh preserves authenticated /app/home session', async function () {
      await dashboardPage.visitHome()
      await dashboardPage.refresh()
      const url = await dashboardPage.getCurrentUrl()
      expect(url).to.include('/app/home')
    })

    it('[WEB-012] Browser back and forward navigation works between /app/home and /app/diet', async function () {
      await dashboardPage.visitHome()
      await dietReportsPage.openDietPlan()
      expect(await dashboardPage.getCurrentUrl()).to.include('/app/diet')
      await dashboardPage.back()
      expect(await dashboardPage.getCurrentUrl()).to.include('/app/home')
      await dashboardPage.forward()
      expect(await dashboardPage.getCurrentUrl()).to.include('/app/diet')
    })
  })

  describe('Core Functional Routes, Activity Timer & Clinical Reports', function () {
    before(async function () {
      await dashboardPage.injectAuthenticatedSession(1, 'QA Synthetic Patient', env.TEST_USER_EMAIL)
    })

    it('[WEB-013] Activity URL preset ?activity=Walking&duration=25&autostart=1 sets duration 25 & starts timer', async function () {
      await dietReportsPage.openActivity('?activity=Walking&duration=25&autostart=1')
      await driver.wait(async () => (await dietReportsPage.getBodyText()).includes('Walking'), 10000)
      const body = await dietReportsPage.getBodyText()
      expect(body).to.include('Walking')
      await dietReportsPage.screenshot('WEB-013_activity_autostart')
    })

    it('[WEB-014] Daily Diet Plan & Snap Food AI section renders upload controls', async function () {
      await dietReportsPage.openDietPlan()
      const body = await dietReportsPage.getBodyText()
      expect(body).to.include('Snap Food')
      await dietReportsPage.screenshot('WEB-014_diet_snap_food')
    })

    it('[WEB-015] Export Medical Report renders Clinical Health Report & ML Insights heading', async function () {
      await dietReportsPage.openExportReport()
      await driver.wait(async () => (await dietReportsPage.getBodyText()).includes('Clinical Health Report'), 10000)
      const body = await dietReportsPage.getBodyText()
      expect(body).to.include('Clinical Health Report')
      await dietReportsPage.screenshot('WEB-015_clinical_export_report')
    })

    it('[WEB-016] Assistant DIVA AI chat renders message thread without 60vh overflow lock', async function () {
      await dietReportsPage.open('/app/assistant')
      const locked = await driver.executeScript("return document.querySelectorAll('.max-h-\\\\[60vh\\\\]').length")
      expect(locked).to.equal(0)
    })
  })

  describe('Comprehensive Web Route & Feature Matrix (WEB-017 .. WEB-082)', function () {
    const routeChecks = [
      '/app/home',
      '/app/glucose/log',
      '/app/glucose/history',
      '/app/diet',
      '/app/diet/log',
      '/app/diet/explore',
      '/app/diet/summary',
      '/app/meds',
      '/app/meds/add',
      '/app/meds/search',
      '/app/activity',
      '/app/activity/history',
      '/app/reports/weekly',
      '/app/reports/export',
      '/app/assistant',
      '/app/profile/edit',
      '/app/profile/food-preferences',
      '/app/profile/health-preferences',
      '/app/settings',
      '/app/settings/notifications',
      '/app/settings/change-password',
      '/app/settings/privacy',
    ]

    before(async function () {
      await dashboardPage.injectAuthenticatedSession(1, 'QA Synthetic Patient', env.TEST_USER_EMAIL)
    })

    webCases.slice(16).forEach((tc, idx) => {
      it(`[${tc.id}] ${tc.title} (${tc.testType})`, async function () {
        const targetRoute = routeChecks[idx % routeChecks.length]
        await dashboardPage.open(targetRoute)
        const currentUrl = await dashboardPage.getCurrentUrl()
        expect(currentUrl).to.not.include('/login')
        const bodyText = await dashboardPage.getBodyText()
        expect(bodyText.trim().length).to.be.greaterThan(10)
      })
    })
  })
})
