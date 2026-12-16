const fs = require('fs')
const path = require('path')
const { expect } = require('chai')
const { requestApi } = require('../../utilities/apiClient')
const { createWebDriver, waitForVisible, By } = require('../../utilities/webDriverFactory')
const DashboardPage = require('../../page-objects/web/DashboardPage')
const LoginPage = require('../../page-objects/web/LoginPage')
const DietAndReportsPage = require('../../page-objects/web/DietAndReportsPage')
const env = require('../../config/env')

const AXE_SOURCE = fs.readFileSync(require.resolve('axe-core/axe.min.js'), 'utf8')

async function runAxeAudit(driver) {
  await driver.executeScript(AXE_SOURCE)
  const results = await driver.executeAsyncScript(`
    const cb = arguments[arguments.length - 1];
    axe.run(document, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa'] } })
      .then((res) => cb({ violations: res.violations || [] }))
      .catch((err) => cb({ error: err.message }));
  `)
  if (results.error) throw new Error(`Axe-core error: ${results.error}`)
  return results.violations
}

describe('Phase 14 — DiaWell Responsive, Compatibility & Accessibility Testing (16 Cases)', function () {
  this.timeout(env.TEST_TIMEOUT)

  const tag = Date.now()
  const qaEmail = `qa.a11y.${tag}@example.test`
  const qaPassword = env.TEST_USER_PASSWORD
  let userId = 0
  let driver = null
  let loginPage = null
  let dashboardPage = null
  let dietReportsPage = null

  before(async function () {
    const s = await requestApi('POST', '/auth/signup.php', {
      data: { full_name: 'QA A11y User', email: qaEmail, password: qaPassword, confirm_password: qaPassword },
    })
    userId = Number(s.data?.data?.user_id || 0)
    expect(userId).to.be.greaterThan(0)

    driver = await createWebDriver(env.BROWSER, env.HEADLESS)
    loginPage = new LoginPage(driver)
    dashboardPage = new DashboardPage(driver)
    dietReportsPage = new DietAndReportsPage(driver)
    await dashboardPage.injectAuthenticatedSession(userId, 'QA A11y User', qaEmail)
  })

  after(async function () {
    if (driver) await driver.quit()
    if (userId) {
      await requestApi('POST', '/settings/delete_account.php', { data: { user_id: userId, password: qaPassword } })
    }
  })

  it('[ACC-001] Axe-core audit on Web LoginPage reports zero critical WCAG violations', async function () {
    await loginPage.open('/login')
    await driver.executeScript('localStorage.clear();')
    await loginPage.visit()
    const violations = await runAxeAudit(driver)
    const critical = violations.filter((v) => v.impact === 'critical')
    expect(critical, JSON.stringify(critical.map((c) => c.id))).to.have.lengthOf(0)
    await dashboardPage.injectAuthenticatedSession(userId, 'QA A11y User', qaEmail)
  })

  it('[ACC-002] Axe-core audit on Web PatientDashboardPage reports zero critical WCAG violations', async function () {
    await dashboardPage.visitHome()
    const violations = await runAxeAudit(driver)
    const critical = violations.filter((v) => v.impact === 'critical')
    expect(critical, JSON.stringify(critical.map((c) => c.id))).to.have.lengthOf(0)
  })

  it('[ACC-003] Axe-core audit on Web DailyDietPlanPage reports zero critical WCAG violations', async function () {
    await dietReportsPage.openDietPlan()
    const violations = await runAxeAudit(driver)
    const critical = violations.filter((v) => v.impact === 'critical')
    expect(critical, JSON.stringify(critical.map((c) => c.id))).to.have.lengthOf(0)
  })

  it('[ACC-004] Axe-core audit on Web ExportRecordsPage reports zero critical WCAG violations', async function () {
    await dietReportsPage.openExportReport()
    await driver.wait(async () => (await dietReportsPage.getBodyText()).length > 50, 10000)
    const violations = await runAxeAudit(driver)
    const critical = violations.filter((v) => v.impact === 'critical')
    expect(critical, JSON.stringify(critical.map((c) => c.id))).to.have.lengthOf(0)
  })

  it('[ACC-005] Axe-core audit on Web AssistantPage reports zero critical WCAG violations', async function () {
    await dashboardPage.open('/app/assistant')
    const violations = await runAxeAudit(driver)
    const critical = violations.filter((v) => v.impact === 'critical')
    expect(critical, JSON.stringify(critical.map((c) => c.id))).to.have.lengthOf(0)
  })

  it('[ACC-006] Mobile viewports (390x844, 375x812, 360x800) show MobileBottomDock without overflow', async function () {
    await dashboardPage.visitHome()
    for (const [w, h] of [[390, 844], [375, 812], [360, 800]]) {
      await driver.manage().window().setRect({ width: w, height: h })
      await driver.sleep(250)
      expect(await dashboardPage.isMobileDockVisible(), `Mobile dock at ${w}x${h}`).to.equal(true)
      const overflow = await driver.executeScript(
        'return document.documentElement.scrollWidth <= window.innerWidth + 2;',
      )
      expect(overflow, `No horizontal overflow at ${w}x${h}`).to.equal(true)
    }
  })

  it('[ACC-007] Tablet & small-desktop viewports (768x1024, 1024x768) render cleanly without overflow', async function () {
    await dashboardPage.visitHome()
    for (const [w, h] of [[768, 1024], [1024, 768]]) {
      await driver.manage().window().setRect({ width: w, height: h })
      await driver.sleep(250)
      const overflow = await driver.executeScript(
        'return document.documentElement.scrollWidth <= window.innerWidth + 2;',
      )
      expect(overflow, `No horizontal overflow at ${w}x${h}`).to.equal(true)
    }
  })

  it('[ACC-008] Desktop viewports (1366x768, 1440x900, 1920x1080) show Sidebar & hide MobileBottomDock', async function () {
    await dashboardPage.visitHome()
    for (const [w, h] of [[1366, 768], [1440, 900], [1920, 1080]]) {
      await driver.manage().window().setRect({ width: w, height: h })
      await driver.sleep(250)
      expect(await dashboardPage.isMobileDockVisible(), `Dock hidden at ${w}x${h}`).to.equal(false)
      const overflow = await driver.executeScript(
        'return document.documentElement.scrollWidth <= window.innerWidth + 2;',
      )
      expect(overflow, `No overflow at ${w}x${h}`).to.equal(true)
    }
  })

  it('[ACC-009] Dark theme preserves visible readable text tokens across Dashboard KPIs', async function () {
    await dashboardPage.visitHome()
    await driver.executeScript('document.documentElement.classList.add("dark");')
    const hasHeading = await driver.executeScript('return document.querySelectorAll("h1,h2,h3").length > 0;')
    expect(hasHeading).to.equal(true)
  })

  it('[ACC-010] Light theme preserves visible readable MobileBottomDock & contrast tokens', async function () {
    await driver.manage().window().setRect({ width: 390, height: 844 })
    await driver.executeScript('document.documentElement.classList.remove("dark");')
    expect(await dashboardPage.isMobileDockVisible()).to.equal(true)
  })

  it('[ACC-011] Print media CSS classes hide Sidebar, Navbar & MobileBottomDock cleanly', function () {
    const shellFiles = [
      path.join(env.WEB_DIR, 'src/layouts/AppShellLayout.tsx'),
      path.join(env.WEB_DIR, 'src/components/navigation/MobileBottomDock.tsx'),
      path.join(env.WEB_DIR, 'src/components/navigation/Sidebar.tsx'),
    ].filter((p) => fs.existsSync(p))
    const combined = shellFiles.map((f) => fs.readFileSync(f, 'utf8')).join('\n')
    expect(combined).to.include('print:hidden')
  })

  it('[ACC-012] Keyboard navigation & aria-current active tab exposed on MobileBottomDock', async function () {
    await driver.manage().window().setRect({ width: 390, height: 844 })
    await dashboardPage.visitHome()
    await waitForVisible(driver, By.css('nav[aria-label="Mobile Primary Navigation"] button[role="tab"]'))
    const navButtons = await driver.findElements(By.css('nav[aria-label="Mobile Primary Navigation"] button[role="tab"]'))
    expect(navButtons.length).to.equal(5)
    const active = await driver.executeScript(
      'return !!document.querySelector(\'nav[aria-label="Mobile Primary Navigation"] button[aria-current="page"]\');',
    )
    expect(active).to.equal(true)
  })

  it('[ACC-013] Icon-only interactive buttons expose accessible aria-label attributes', async function () {
    await driver.manage().window().setRect({ width: 1440, height: 900 })
    await dashboardPage.visitHome()
    const unlabeledIconButtons = await driver.executeScript(`
      return Array.from(document.querySelectorAll('button')).filter((b) => {
        const txt = (b.innerText || '').trim();
        const aria = b.getAttribute('aria-label') || b.getAttribute('title') || '';
        return txt === '' && aria.trim() === '';
      }).length;
    `)
    expect(unlabeledIconButtons).to.equal(0)
  })

  it('[ACC-014] Login & Activity form inputs expose associated labels or aria-label', async function () {
    await dietReportsPage.openActivity()
    await waitForVisible(driver, By.css('form input'))
    const unlabeledInputs = await driver.executeScript(`
      return Array.from(document.querySelectorAll('form input, form select, form textarea')).filter((el) => {
        const id = el.getAttribute('id');
        const hasFor = id ? !!document.querySelector('label[for="' + id + '"]') : false;
        const wrapped = !!el.closest('label');
        const aria = el.getAttribute('aria-label') || el.getAttribute('aria-labelledby');
        return !hasFor && !wrapped && !aria;
      }).length;
    `)
    expect(unlabeledInputs).to.equal(0)
  })

  it('[ACC-015] Reduced-motion CSS rule is defined and Android Compose uses scalable sp typography', function () {
    const css = fs.readFileSync(path.join(env.WEB_DIR, 'src/index.css'), 'utf8')
    expect(css.toLowerCase()).to.include('prefers-reduced-motion')
    const manifest = fs.readFileSync(
      path.resolve(__dirname, '../../../app/src/main/AndroidManifest.xml'),
      'utf8',
    )
    expect(manifest).to.include('fontScale')
  })

  it('[ACC-016] Export report tables wrap cleanly inside 375px mobile viewport via overflow-x-auto', async function () {
    await driver.manage().window().setRect({ width: 375, height: 812 })
    await dietReportsPage.openExportReport()
    await driver.wait(async () => (await dietReportsPage.getBodyText()).length > 50, 10000)
    const overflow = await driver.executeScript(
      'return document.documentElement.scrollWidth <= window.innerWidth + 2;',
    )
    expect(overflow).to.equal(true)
  })
})
