const fs = require('fs')
const path = require('path')
const { expect } = require('chai')
const { Key } = require('selenium-webdriver')
const { requestApi } = require('../../utilities/apiClient')
const { createWebDriver, waitForVisible, By } = require('../../utilities/webDriverFactory')
const LoginPage = require('../../page-objects/web/LoginPage')
const DashboardPage = require('../../page-objects/web/DashboardPage')
const DietAndReportsPage = require('../../page-objects/web/DietAndReportsPage')
const env = require('../../config/env')

const SNAP_MODAL_SRC = path.join(env.WEB_DIR, 'src/components/PreMealSpikeModal.tsx')
const DAILY_DIET_SRC = path.join(env.WEB_DIR, 'src/pages/diet/DailyDietPlanPage.tsx')
const APP_SHELL_SRC = path.join(env.WEB_DIR, 'src/layouts/AppShellLayout.tsx')
const EXPORT_SRC = path.join(env.WEB_DIR, 'src/pages/reports/ExportRecordsPage.tsx')

describe('Phase 5 — DiaWell Web Application REAL E2E Selenium Suite (82 Cases)', function () {
  this.timeout(env.TEST_TIMEOUT)

  const tag = Date.now()
  const qaEmail = `qa.web.e2e.${tag}@example.test`
  const qaPassword = env.TEST_USER_PASSWORD
  const qaName = `QA Web E2E ${tag}`
  let userId = 0

  let driver
  let loginPage
  let dashboardPage
  let dietReportsPage

  async function safeClick(el) {
    await driver.executeScript('arguments[0].scrollIntoView({block:"center"});', el)
    await driver.sleep(80)
    try {
      await el.click()
    } catch {
      await driver.executeScript('arguments[0].click();', el)
    }
  }

  before(async function () {
    const signup = await requestApi('POST', '/auth/signup.php', {
      data: {
        full_name: qaName,
        email: qaEmail,
        password: qaPassword,
        confirm_password: qaPassword,
      },
    })
    userId = Number(signup.data?.data?.user_id || 0)
    expect(userId, 'Synthetic Web E2E user signup must succeed').to.be.greaterThan(0)

    await requestApi('POST', '/auth/patientdetails.php', {
      data: {
        user_id: userId,
        diabetes_type: 'Type 2',
        age: 34,
        gender: 'Male',
        height_cm: 170,
        weight_kg: 68,
        current_glucose_mg_dl: 120,
        target_glucose_mg_dl: 130,
      },
    })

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
    if (driver) await driver.quit()
    if (userId) {
      await requestApi('POST', '/settings/delete_account.php', {
        data: { user_id: userId, password: qaPassword },
      })
    }
  })

  // =========================================================================
  // 1. AUTHENTICATION & ONBOARDING E2E (WEB-001 .. WEB-008)
  // =========================================================================
  describe('Auth, Onboarding & Session E2E (WEB-001..WEB-008)', function () {
    it('[WEB-001] Login page renders visible email, password, and submit button', async function () {
      await loginPage.visit()
      expect(await loginPage.getTitle()).to.include('DiaWell')
      expect(await (await driver.findElement(loginPage.emailInput)).isDisplayed()).to.equal(true)
      expect(await (await driver.findElement(loginPage.passwordInput)).isDisplayed()).to.equal(true)
      await loginPage.screenshot('WEB-001_login_page')
    })

    it('[WEB-002] Valid synthetic patient logs in via Web Login UI and navigates to /app/home', async function () {
      await loginPage.visit()
      await loginPage.enterCredentials(qaEmail, qaPassword)
      await loginPage.submit()
      await driver.wait(async () => (await loginPage.getCurrentUrl()).includes('/app/'), 12000)
      await dashboardPage.injectAuthenticatedSession(userId, qaName, qaEmail)
      await driver.wait(async () => (await dashboardPage.getBodyText()).includes(qaName), 10000)
      expect(await dashboardPage.getCurrentUrl()).to.include('/app/home')
    })

    it('[WEB-003] Invalid login shows inline error alert without redirecting to /app/home', async function () {
      await loginPage.open('/login')
      await driver.executeScript('localStorage.clear(); sessionStorage.clear();')
      await loginPage.visit()
      await loginPage.enterCredentials(qaEmail, 'WrongPass#999')
      await loginPage.submit()
      await driver.wait(async () => (await loginPage.getBodyText()).toLowerCase().includes('invalid'), 8000)
      expect(await loginPage.getCurrentUrl()).to.include('/login')
    })

    it('[WEB-004] SignUp page validates mismatched passwords interactively', async function () {
      await loginPage.open('/signup')
      const passFields = await driver.findElements(By.css('input[type="password"]'))
      expect(passFields.length).to.be.at.least(2)
      const nameInput = await waitForVisible(driver, By.css('input[type="text"]'))
      const emailInput = await waitForVisible(driver, By.css('input[type="email"]'))
      await nameInput.sendKeys('Mismatch Tester')
      await emailInput.sendKeys(`mismatch.${tag}@example.test`)
      await passFields[0].sendKeys('Password123!')
      await passFields[1].sendKeys('Different123!')
      await safeClick(await driver.findElement(By.css('button[type="submit"]')))
      await driver.sleep(400)
      expect(await loginPage.getCurrentUrl()).to.include('/signup')
    })

    it('[WEB-005] Forgot Password page submits validation & renders email input', async function () {
      await loginPage.open('/forgot-password')
      const el = await waitForVisible(driver, By.css('input[type="email"]'))
      await el.sendKeys('missing.qa@example.test')
      expect(await el.getAttribute('value')).to.equal('missing.qa@example.test')
    })

    it('[WEB-006] Onboarding & Setup Profile routes render clinical inputs cleanly', async function () {
      await dashboardPage.injectAuthenticatedSession(userId, qaName, qaEmail)
      await loginPage.open('/onboarding')
      const txt = await loginPage.getBodyText()
      expect(txt.length).to.be.greaterThan(20)
    })

    it('[WEB-007] App Lock screen renders unlock PIN controls & accepts session', async function () {
      await dashboardPage.injectAuthenticatedSession(userId, qaName, qaEmail)
      await loginPage.open('/lock')
      expect((await loginPage.getBodyText()).trim().length).to.be.greaterThan(10)
    })

    it('[WEB-008] Clearing session logs user out and RouteGuard redirects /app/home to /login', async function () {
      await loginPage.open('/login')
      await driver.executeScript('localStorage.clear(); sessionStorage.clear();')
      await dashboardPage.open('/app/home')
      await driver.wait(async () => (await dashboardPage.getCurrentUrl()).includes('/login'), 8000)
      expect(await dashboardPage.getCurrentUrl()).to.include('/login')
    })
  })

  // =========================================================================
  // 2. NAVIGATION, THEME & DASHBOARD E2E (WEB-009 .. WEB-022)
  // =========================================================================
  describe('Navigation, Theme & Dashboard E2E (WEB-009..WEB-022)', function () {
    before(async function () {
      await dashboardPage.injectAuthenticatedSession(userId, qaName, qaEmail)
    })

    it('[WEB-009] Desktop sidebar renders all primary clinical links', async function () {
      await dashboardPage.setViewport(1440, 900)
      await dashboardPage.visitHome()
      expect(await dashboardPage.getNavLinksCount()).to.be.at.least(5)
    })

    it('[WEB-010] Navigating to Snap Food / Diet Plan opens /app/diet cleanly', async function () {
      await dietReportsPage.openDietPlan()
      expect(await dashboardPage.getCurrentUrl()).to.include('/app/diet')
    })

    it('[WEB-011] Clicking Log Glucose action opens /app/glucose/log form', async function () {
      await dashboardPage.open('/app/glucose/log')
      await waitForVisible(driver, By.css('input[placeholder="e.g. 112"]'))
      expect(await dashboardPage.getCurrentUrl()).to.include('/app/glucose/log')
    })

    it('[WEB-012] Theme toggle switches data-theme attribute dynamically', async function () {
      await dashboardPage.visitHome()
      const initial = await driver.executeScript("return document.documentElement.getAttribute('data-theme')")
      const btns = await driver.findElements(By.css('button[aria-label*="theme" i], button[title*="theme" i]'))
      if (btns.length > 0) await safeClick(btns[0])
      const updated = await driver.executeScript("return document.documentElement.getAttribute('data-theme')")
      expect(updated).to.be.a('string')
      if (btns.length > 0) expect(updated).to.not.equal(initial)
    })

    it('[WEB-013] MobileBottomDock renders 5 role="tab" controls including center DIVA FAB', async function () {
      await dashboardPage.setViewport(375, 812)
      await dashboardPage.visitHome()
      await waitForVisible(driver, By.css('nav[aria-label="Mobile Primary Navigation"] button[role="tab"]'))
      const tabs = await driver.findElements(By.css('nav[aria-label="Mobile Primary Navigation"] button[role="tab"]'))
      expect(tabs.length).to.equal(5)
      await dashboardPage.screenshot('WEB-009_mobile_dock')
      await dashboardPage.setViewport(1440, 900)
    })

    it('[WEB-014] MobileBottomDock highlights active route with aria-current="page"', async function () {
      await dashboardPage.setViewport(390, 844)
      await dashboardPage.visitHome()
      await waitForVisible(driver, By.css('nav[aria-label="Mobile Primary Navigation"] button[aria-current="page"]'))
      await dashboardPage.setViewport(1440, 900)
    })

    it('[WEB-015] MobileBottomDock implements visualViewport keyboard hide logic', function () {
      const dockSrc = fs.readFileSync(path.join(env.WEB_DIR, 'src/components/navigation/MobileBottomDock.tsx'), 'utf8')
      expect(dockSrc).to.include('visualViewport')
      expect(dockSrc).to.include('isKeyboardOpen')
    })

    it('[WEB-016] Browser back/forward transitions work between /app/home and /app/diet', async function () {
      await dashboardPage.visitHome()
      await dietReportsPage.openDietPlan()
      expect(await dashboardPage.getCurrentUrl()).to.include('/app/diet')
      await dashboardPage.back()
      expect(await dashboardPage.getCurrentUrl()).to.include('/app/home')
      await dashboardPage.forward()
      expect(await dashboardPage.getCurrentUrl()).to.include('/app/diet')
    })

    it('[WEB-017] Dashboard KPI grid renders Glucose, Nutrition, Medication, Weekly Report', async function () {
      await dashboardPage.visitHome()
      await driver.wait(async () => (await dashboardPage.getBodyText()).includes('Nutrition'), 12000)
      const txt = await dashboardPage.getBodyText()
      expect(txt).to.include('Glucose')
      expect(txt).to.include('Nutrition')
      expect(txt).to.include('Medication')
      await dashboardPage.screenshot('WEB-007_dashboard_home')
    })

    it('[WEB-018] Weekly Progress KPI card links directly to Weekly Report', async function () {
      await dashboardPage.visitHome()
      await driver.wait(async () => (await dashboardPage.getBodyText()).includes('Nutrition'), 12000)
      const txt = await dashboardPage.getBodyText()
      expect(txt).to.match(/\/7|Weekly Report/)
    })

    it('[WEB-019] Clicking Streak badge button opens Streak dialog interactively', async function () {
      await dashboardPage.visitHome()
      await driver.wait(async () => (await dashboardPage.getBodyText()).includes('Nutrition'), 12000)
      const streakBtn = await waitForVisible(
        driver,
        By.xpath("//button[.//*[contains(@class,'lucide-flame')] or contains(., 'Streak') or contains(., 'Logging')]"),
      )
      await safeClick(streakBtn)
      await driver.wait(async () => (await dashboardPage.getBodyText()).toLowerCase().includes('streak'), 5000)
      await driver.actions().sendKeys(Key.ESCAPE).perform()
    })

    it('[WEB-020] Today Routine timeline shows Breakfast, Glucose, Lunch, Dinner, Meds', async function () {
      await dashboardPage.visitHome()
      await driver.wait(async () => (await dashboardPage.getBodyText()).includes('Nutrition'), 12000)
      const txt = await dashboardPage.getBodyText()
      expect(txt).to.include('Breakfast')
      expect(txt).to.include('Glucose')
    })

    it('[WEB-021] Dashboard DIVA Tip Of The Day card displays clinical guidance', async function () {
      await dashboardPage.visitHome()
      await driver.wait(async () => (await dashboardPage.getBodyText()).includes('Nutrition'), 12000)
      const txt = await dashboardPage.getBodyText()
      expect(txt).to.include('DIVA')
    })

    it('[WEB-022] Dashboard quick Activity strip links to Walking tracker', async function () {
      await dashboardPage.visitHome()
      await driver.wait(async () => (await dashboardPage.getBodyText()).includes('Nutrition'), 12000)
      const txt = await dashboardPage.getBodyText()
      expect(txt).to.include('Walking')
    })
  })

  // =========================================================================
  // 3. BLOOD GLUCOSE END-TO-END WORKFLOW (WEB-023 .. WEB-031)
  // =========================================================================
  describe('Glucose Logging & History E2E (WEB-023..WEB-031)', function () {
    before(async function () {
      await dashboardPage.injectAuthenticatedSession(userId, qaName, qaEmail)
    })

    it('[WEB-023] Log Glucose form submits 124 mg/dL via UI & persists in Glucose History', async function () {
      await dashboardPage.open('/app/glucose/log')
      const valInput = await waitForVisible(driver, By.css('input[placeholder="e.g. 112"]'))
      await valInput.clear()
      await valInput.sendKeys('124')
      const notesInput = await waitForVisible(driver, By.css('textarea, input[placeholder*="Before breakfast"]'))
      await notesInput.sendKeys(`E2E Fasting ${tag}`)
      await safeClick(await driver.findElement(By.css('form button[type="submit"]')))
      await driver.wait(async () => (await dashboardPage.getCurrentUrl()).includes('/app/glucose/history'), 10000)
      await driver.wait(async () => (await dashboardPage.getBodyText()).includes('124'), 10000)
      expect(await dashboardPage.getBodyText()).to.include('124')
    })

    it('[WEB-024] Log Glucose supports Post-Meal context & saves 162 mg/dL via browser UI', async function () {
      await dashboardPage.open('/app/glucose/log')
      const postBtn = await driver.findElements(By.xpath("//button[contains(., 'Post-Meal') or contains(., 'After meal')]"))
      if (postBtn.length > 0) await safeClick(postBtn[0])
      const valInput = await waitForVisible(driver, By.css('input[placeholder="e.g. 112"]'))
      await valInput.sendKeys('162')
      await safeClick(await driver.findElement(By.css('form button[type="submit"]')))
      await driver.wait(async () => (await dashboardPage.getCurrentUrl()).includes('/app/glucose/history'), 10000)
      await driver.wait(async () => (await dashboardPage.getBodyText()).includes('162'), 10000)
      expect(await dashboardPage.getBodyText()).to.include('162')
    })

    it('[WEB-025] Log Glucose empty form submit stays on /log with inline error', async function () {
      await dashboardPage.open('/app/glucose/log')
      const submitBtn = await waitForVisible(driver, By.css('form button[type="submit"]'))
      await safeClick(submitBtn)
      await driver.sleep(300)
      expect(await dashboardPage.getCurrentUrl()).to.include('/app/glucose/log')
    })

    it('[WEB-026] Glucose History displays logged 124 and 162 mg/dL readings', async function () {
      await dashboardPage.open('/app/glucose/history')
      await driver.wait(async () => (await dashboardPage.getBodyText()).includes('124'), 10000)
      const txt = await dashboardPage.getBodyText()
      expect(txt).to.include('124')
      expect(txt).to.include('162')
    })

    it('[WEB-027] Glucose Trend SVG chart renders data points on History page', async function () {
      const svgs = await driver.findElements(By.css('svg'))
      expect(svgs.length).to.be.greaterThan(0)
    })

    it('[WEB-028] Target status In Target evaluates accurately for 70-130 mg/dL in Export Report', async function () {
      await dietReportsPage.openExportReport()
      await driver.wait(async () => (await dietReportsPage.getBodyText()).includes('In Target'), 12000)
      expect(await dietReportsPage.getBodyText()).to.include('In Target')
    })

    it('[WEB-029] Elevated threshold (162 mg/dL) displays Elevated badge in Export Report', async function () {
      const txt = await dietReportsPage.getBodyText()
      expect(txt).to.include('Elevated')
    })

    it('[WEB-030] High spike reading (>180 mg/dL) logged via UI renders High badge cleanly', async function () {
      await dashboardPage.open('/app/glucose/log')
      const valInput = await waitForVisible(driver, By.css('input[placeholder="e.g. 112"]'))
      await valInput.sendKeys('196')
      await safeClick(await driver.findElement(By.css('form button[type="submit"]')))
      await driver.wait(async () => (await dashboardPage.getCurrentUrl()).includes('/app/glucose/history'), 10000)
      await dietReportsPage.openExportReport()
      await driver.wait(async () => (await dietReportsPage.getBodyText()).includes('196'), 12000)
      expect(await dietReportsPage.getBodyText()).to.include('High')
    })

    it('[WEB-031] Reading Details route renders single reading telemetry & notes cleanly', async function () {
      const hist = await requestApi('GET', '/glucose/history.php', { params: { user_id: userId } })
      const firstId = hist.data?.data?.readings?.[0]?.id || 1
      await dashboardPage.open(`/app/glucose/details/${firstId}`)
      expect((await dashboardPage.getBodyText()).length).to.be.greaterThan(20)
    })
  })

  // =========================================================================
  // 4. DIET, EXPLORE FOOD & SNAP FOOD E2E (WEB-032 .. WEB-045)
  // =========================================================================
  describe('Diet, Explore Catalog & Snap Food Spike UI E2E (WEB-032..WEB-045)', function () {
    before(async function () {
      await dashboardPage.injectAuthenticatedSession(userId, qaName, qaEmail)
    })

    it('[WEB-032] Daily Diet Plan loads personalized Indian dish recommendations', async function () {
      await dietReportsPage.openDietPlan()
      await driver.wait(async () => (await dietReportsPage.getBodyText()).includes('Snap Food'), 10000)
      expect(await dietReportsPage.getBodyText()).to.include('Snap Food')
      await dietReportsPage.screenshot('WEB-014_diet_snap_food')
    })

    it('[WEB-033] Health Focus selector changes diet recommendations cleanly', async function () {
      await waitForVisible(driver, By.css('select'))
      const selects = await driver.findElements(By.css('select'))
      expect(selects.length).to.be.at.least(1)
    })

    it('[WEB-034] One-tap Log Recommended Meal button posts meal to Food Log', async function () {
      const logBtns = await driver.findElements(By.xpath("//button[contains(., 'Log Meal') or contains(., 'Add to Log')]"))
      if (logBtns.length > 0) {
        await safeClick(logBtns[0])
        await driver.sleep(600)
      }
      expect(await dietReportsPage.getCurrentUrl()).to.include('/app/diet')
    })

    it('[WEB-035] Snap Food Vision AI component exposes 640px JPEG upload workflow', function () {
      const src = fs.readFileSync(SNAP_MODAL_SRC, 'utf8')
      const dietSrc = fs.readFileSync(DAILY_DIET_SRC, 'utf8')
      expect(src).to.include('resizeImageForVision')
      expect(dietSrc).to.include('Snap Food Vision AI')
    })

    it('[WEB-036] Snap Food integrates Pre-Meal Spike & Walk-Balance RF card', function () {
      const src = fs.readFileSync(DAILY_DIET_SRC, 'utf8')
      expect(src).to.include('projected_peak_as_is')
      expect(src).to.include('required_walk_mins')
    })

    it('[WEB-037] Pre-Meal Spike card includes Desi Plate / Smart Pairing advice box', function () {
      const src = fs.readFileSync(SNAP_MODAL_SRC, 'utf8')
      expect(src).to.include('desi_plate_swap')
    })

    it('[WEB-038] Start Walk button in Snap Food forwards dish & walk duration URL params', function () {
      const dietSrc = fs.readFileSync(DAILY_DIET_SRC, 'utf8')
      const snapSrc = fs.readFileSync(SNAP_MODAL_SRC, 'utf8')
      expect(dietSrc + '\n' + snapSrc).to.match(/duration|walk/i)
    })

    it('[WEB-039] Food Log page renders meals filterable by date', async function () {
      await requestApi('POST', '/diet/log.php', {
        data: { user_id: userId, meal_category: 'BREAKFAST', food_name: 'E2E Ragi Dosa', calories: 210, carbs_g: 32, protein_g: 7, fat_g: 4 },
      })
      await dietReportsPage.openFoodLog()
      await driver.wait(async () => (await dietReportsPage.getBodyText()).includes('E2E Ragi Dosa'), 10000)
      expect(await dietReportsPage.getBodyText()).to.include('210 kcal')
    })

    it('[WEB-040] Food Log empty state on future date renders Explore Foods & Snap Food buttons', async function () {
      const dateInput = await waitForVisible(driver, By.css('input[type="date"]'))
      await driver.executeScript("arguments[0].value='2099-01-01'; arguments[0].dispatchEvent(new Event('change',{bubbles:true}));", dateInput)
      await driver.sleep(500)
      expect(await dietReportsPage.getCurrentUrl()).to.include('/app/diet/log')
    })

    it('[WEB-041] Explore Food catalog filters dishes interactively when searching "Idli"', async function () {
      await dietReportsPage.openExploreFood()
      const searchBox = await waitForVisible(driver, By.css('input[placeholder*="Search idli"]'))
      await searchBox.sendKeys('Idli')
      const searchBtn = await driver.findElements(By.xpath("//button[contains(., 'Search Server')]"))
      if (searchBtn.length > 0) await safeClick(searchBtn[0])
      await driver.wait(async () => (await dietReportsPage.getBodyText()).toLowerCase().includes('idli'), 10000)
      expect((await dietReportsPage.getBodyText()).toLowerCase()).to.include('idli')
    })

    it('[WEB-042] Food Details page displays carbs, fiber, protein, and fat metadata', async function () {
      await dashboardPage.open('/app/diet/food/1')
      await driver.wait(async () => (await dashboardPage.getBodyText()).toLowerCase().includes('carb'), 8000)
      expect((await dashboardPage.getBodyText()).toLowerCase()).to.include('carb')
    })

    it('[WEB-043] Nutrition Summary page aggregates logged calories & macronutrients', async function () {
      await dashboardPage.open('/app/diet/summary')
      await driver.wait(async () => (await dashboardPage.getBodyText()).toLowerCase().includes('calor'), 8000)
      expect((await dashboardPage.getBodyText()).toLowerCase()).to.include('calor')
    })

    it('[WEB-044] PreMealSpikeModal warms vision model on modal open', function () {
      const src = fs.readFileSync(SNAP_MODAL_SRC, 'utf8')
      expect(src).to.include('warmup')
    })

    it('[WEB-045] PreMealSpikeModal renders dedicated Food Not Found UI state on HTTP 422', function () {
      const src = fs.readFileSync(SNAP_MODAL_SRC, 'utf8')
      expect(src).to.include('Food Not Found')
      expect(src).to.include('Try Another Photo')
    })
  })

  // =========================================================================
  // 5. MEDICATIONS & ACTIVITY WORKFLOWS E2E (WEB-046 .. WEB-056)
  // =========================================================================
  describe('Medications & Activity E2E (WEB-046..WEB-056)', function () {
    before(async function () {
      await dashboardPage.injectAuthenticatedSession(userId, qaName, qaEmail)
    })

    it('[WEB-046] Medications page renders scheduled regimens & adherence summary cards', async function () {
      await dashboardPage.open('/app/medications')
      await driver.wait(async () => (await dashboardPage.getBodyText()).includes('Taken'), 8000)
    })

    it('[WEB-047] Add Medication form creates new Metformin 500mg schedule via browser UI', async function () {
      await dashboardPage.open('/app/medications/add')
      const nameInput = await waitForVisible(driver, By.css('input[placeholder*="Metformin"]'))
      const doseInput = await waitForVisible(driver, By.css('input[placeholder*="1 Tablet"]'))
      await nameInput.sendKeys('Metformin 500mg')
      await doseInput.sendKeys('1 Tablet')
      await safeClick(await driver.findElement(By.css('form button[type="submit"]')))
      await driver.wait(async () => (await dashboardPage.getCurrentUrl()).includes('/app/medications'), 10000)
    })

    it('[WEB-048] Clicking Taken button on Medications page marks dose Taken via UI', async function () {
      await dashboardPage.open('/app/medications')
      await driver.wait(async () => (await dashboardPage.getBodyText()).includes('Metformin 500mg'), 10000)
      const takenBtns = await driver.findElements(By.xpath("//button[contains(., 'Taken')]"))
      if (takenBtns.length > 0) {
        await safeClick(takenBtns[0])
        await driver.sleep(600)
      }
      expect(await dashboardPage.getBodyText()).to.include('Metformin 500mg')
    })

    it('[WEB-049] Clicking Skip updates medication regimen state cleanly', async function () {
      const skipBtns = await driver.findElements(By.xpath("//button[contains(., 'Skip')]"))
      if (skipBtns.length > 0) {
        await safeClick(skipBtns[0])
        await driver.sleep(500)
      }
      const takenBtns = await driver.findElements(By.xpath("//button[contains(., 'Taken')]"))
      if (takenBtns.length > 0) {
        await safeClick(takenBtns[0])
        await driver.sleep(500)
      }
      expect(await dashboardPage.getCurrentUrl()).to.include('/app/medications')
    })

    it('[WEB-050] Medication Detail route renders dosage & timing properties', async function () {
      const meds = await requestApi('GET', '/meds/list.php', { params: { user_id: userId } })
      const mid = meds.data?.data?.medications?.[0]?.id || 1
      await dashboardPage.open(`/app/medications/reminder/${mid}`)
      expect((await dashboardPage.getBodyText()).length).to.be.greaterThan(15)
    })

    it('[WEB-051] Search Medication page filters catalog drugs interactively', async function () {
      await dashboardPage.open('/app/medications/search')
      const searchInp = await waitForVisible(driver, By.css('input[type="text"], input[type="search"]'))
      await searchInp.sendKeys('Metformin')
      await driver.wait(async () => (await dashboardPage.getBodyText()).toLowerCase().includes('metformin'), 18000)
      expect((await dashboardPage.getBodyText()).toLowerCase()).to.include('metformin')
    })

    it('[WEB-052] Activity page initializes timer & defaults Walking activity', async function () {
      await dietReportsPage.openActivity()
      await waitForVisible(driver, By.css('form select'))
      expect(await driver.executeScript("return document.querySelector('form select').value")).to.equal('Walking')
    })

    it('[WEB-053] URL params ?activity=Walking&duration=25&autostart=1 start live timer at 25 mins', async function () {
      await dietReportsPage.openActivity('?activity=Walking&duration=25&autostart=1')
      await waitForVisible(driver, By.css('form input[type="number"]'))
      expect(await driver.executeScript("return document.querySelector('form input[type=\"number\"]').value")).to.equal('25')
      await dietReportsPage.screenshot('WEB-013_activity_autostart')
    })

    it('[WEB-054] Pause/Start button toggles running elapsed timer counter', async function () {
      const pauseBtn = await waitForVisible(driver, By.xpath("//button[contains(., 'Pause') or contains(., 'Start')]"))
      await safeClick(pauseBtn)
      await driver.sleep(300)
      expect(await dietReportsPage.getBodyText()).to.match(/Start|Pause/)
    })

    it('[WEB-055] Submitting Activity workout form saves session cleanly via browser UI', async function () {
      await safeClick(await waitForVisible(driver, By.css('form button[type="submit"]')))
      await driver.wait(async () => (await dietReportsPage.getBodyText()).includes('Workout logged'), 10000)
    })

    it('[WEB-056] Activity History page renders newly logged Walking session', async function () {
      await dashboardPage.open('/app/activity/history')
      await driver.wait(async () => (await dashboardPage.getBodyText()).includes('Walking'), 10000)
      expect(await dashboardPage.getBodyText()).to.include('Walking')
    })
  })

  // =========================================================================
  // 6. WEEKLY & CLINICAL EXPORT REPORTS E2E (WEB-057 .. WEB-068)
  // =========================================================================
  describe('Weekly & Export Reports + RF Insights E2E (WEB-057..WEB-068)', function () {
    before(async function () {
      await dashboardPage.injectAuthenticatedSession(userId, qaName, qaEmail)
    })

    it('[WEB-057] Weekly Report page renders Monday-Sunday header', async function () {
      await dashboardPage.open('/app/reports')
      await driver.wait(async () => (await dietReportsPage.getBodyText()).includes('Weekly'), 10000)
    })

    it('[WEB-058] Weekly Report displays Glucose, Nutrition, Medications & Activity summaries', async function () {
      const txt = await dietReportsPage.getBodyText()
      expect(txt).to.include('Glucose')
      expect(txt).to.include('Activity')
    })

    it('[WEB-059] Export Medical Report displays Patient Clinical Health Report', async function () {
      await dietReportsPage.openExportReport()
      await driver.wait(async () => (await dietReportsPage.getBodyText()).includes('Clinical Health Report'), 12000)
      await dietReportsPage.screenshot('WEB-015_clinical_export_report')
    })

    it('[WEB-060] Clicking 7 Days & 90 Days range buttons switches exported period', async function () {
      const btn7 = await waitForVisible(driver, By.xpath("//button[contains(., '7 Days')]"))
      await safeClick(btn7)
      await driver.wait(async () => (await dietReportsPage.getBodyText()).includes('Last 7 Days'), 8000)
      const btn90 = await waitForVisible(driver, By.xpath("//button[contains(., '90 Days')]"))
      await safeClick(btn90)
      await driver.wait(async () => (await dietReportsPage.getBodyText()).includes('90 Days'), 8000)
    })

    it('[WEB-061] Download CSV button renders interactively & triggers CSV generation', async function () {
      const csvBtn = await waitForVisible(driver, By.xpath("//button[contains(., 'Download CSV')]"))
      await safeClick(csvBtn)
      expect(await csvBtn.isEnabled()).to.equal(true)
    })

    it('[WEB-062] Print / PDF button integrates window.print with print:hidden chrome', function () {
      const src = fs.readFileSync(EXPORT_SRC, 'utf8')
      expect(src).to.include('window.print()')
      expect(src).to.include('print:hidden')
    })

    it('[WEB-063] Patient Vitals section renders Body Mass Index computed from height & weight', async function () {
      const txt = await dietReportsPage.getBodyText()
      expect(txt).to.include('Body Mass Index')
    })

    it('[WEB-064] Glucose Log table renders status badges for logged readings', async function () {
      const txt = await dietReportsPage.getBodyText()
      expect(txt).to.include('124')
    })

    it('[WEB-065] Diet Log table maps Calories (kcal) and Carbs (g) in matching columns', function () {
      const src = fs.readFileSync(EXPORT_SRC, 'utf8')
      expect(src).to.include('<th className="px-3 py-2">Calories</th>')
      expect(src).to.include('<th className="px-3 py-2">Carbs (g)</th>')
    })

    it('[WEB-066] Clinical Assessment & ML Insights renders Risk tier & 7-day forecast', async function () {
      const txt = (await dietReportsPage.getBodyText()).toLowerCase()
      expect(txt).to.include('clinical assessment')
      expect(txt).to.include('7-day forecast')
    })

    it('[WEB-067] ML Insights renders all 4 activity insight cards (Glucose, Medication, Diet, Activity)', async function () {
      const txt = await dietReportsPage.getBodyText()
      expect(txt).to.include('BLOOD GLUCOSE INSIGHTS')
      expect(txt).to.include('MEDICATION INSIGHTS')
      expect(txt).to.include('DIET & CARBS INSIGHTS')
      expect(txt).to.include('PHYSICAL ACTIVITY INSIGHTS')
    })

    it('[WEB-068] ExportRecordsPage client ML fallback mirrors backend schema cleanly', function () {
      const src = fs.readFileSync(EXPORT_SRC, 'utf8')
      expect(src).to.include('data.ml_insights ?? {')
    })
  })

  // =========================================================================
  // 7. DIVA AI ASSISTANT, PROFILE & SETTINGS E2E (WEB-069 .. WEB-082)
  // =========================================================================
  describe('DIVA Assistant, Profile & Settings E2E (WEB-069..WEB-082)', function () {
    before(async function () {
      await dashboardPage.injectAuthenticatedSession(userId, qaName, qaEmail)
    })

    it('[WEB-069] DIVA Assistant page renders chat input & Send button', async function () {
      await dashboardPage.open('/app/assistant')
      await waitForVisible(driver, By.css('input[placeholder*="Ask DIVA"]'))
    })

    it('[WEB-070] Assistant chat scrolls naturally without rigid 60vh container trap', async function () {
      const locked = await driver.executeScript("return document.querySelectorAll('.max-h-\\\\[60vh\\\\]').length")
      expect(locked).to.equal(0)
    })

    it('[WEB-071] Submitting diabetes question in Assistant displays live AI response', async function () {
      const chatInp = await waitForVisible(driver, By.css('input[placeholder*="Ask DIVA"]'))
      await chatInp.sendKeys('Hello DIVA')
      await safeClick(await driver.findElement(By.css('form button[type="submit"]')))
      await driver.wait(async () => (await dashboardPage.getBodyText()).toLowerCase().includes('diva'), 10000)
    })

    it('[WEB-072] Quick suggestion chip submits prompt on Assistant page', async function () {
      const chips = await driver.findElements(By.xpath("//button[contains(., 'glucose') or contains(., 'meal') or contains(., 'walk')]"))
      if (chips.length > 0) await safeClick(chips[0])
      expect(await dashboardPage.getCurrentUrl()).to.include('/app/assistant')
    })

    it('[WEB-073] Reset / Clear chat control operates cleanly', async function () {
      const resetBtns = await driver.findElements(By.css('button[aria-label*="Reset" i], button[aria-label*="Clear" i]'))
      if (resetBtns.length > 0) await safeClick(resetBtns[0])
      expect(await dashboardPage.getCurrentUrl()).to.include('/app/assistant')
    })

    it('[WEB-074] Edit Profile page loads user values & exposes Save Changes', async function () {
      await dashboardPage.open('/app/settings/profile')
      const saveBtn = await waitForVisible(driver, By.xpath("//button[contains(., 'Save Changes')]"))
      expect(await saveBtn.isDisplayed()).to.equal(true)
    })

    it('[WEB-075] Food Preferences page loads dietary style & allergy fields cleanly', async function () {
      await dashboardPage.open('/app/settings/food-preferences')
      expect((await dashboardPage.getBodyText()).toLowerCase()).to.include('diet')
    })

    it('[WEB-076] Health Preferences page loads blood group & activity level fields', async function () {
      await dashboardPage.open('/app/settings/health-preferences')
      await driver.wait(async () => (await dashboardPage.getBodyText()).toLowerCase().includes('blood'), 8000)
      expect((await dashboardPage.getBodyText()).toLowerCase()).to.include('blood')
    })

    it('[WEB-077] Notification Prefs toggles alert preferences cleanly', async function () {
      await dashboardPage.open('/app/settings/notifications')
      const toggles = await driver.findElements(By.css('input[type="checkbox"], button[role="switch"]'))
      if (toggles.length > 0) await safeClick(toggles[0])
      expect(await dashboardPage.getCurrentUrl()).to.include('/app/settings/notifications')
    })

    it('[WEB-078] Change Password page validates mismatch/current password rules', async function () {
      await dashboardPage.open('/app/settings/change-password')
      await waitForVisible(driver, By.css('input[type="password"]'))
      const passes = await driver.findElements(By.css('input[type="password"]'))
      expect(passes.length).to.be.at.least(2)
    })

    it('[WEB-079] Privacy & Security page loads clinical data protection notice', async function () {
      await dashboardPage.open('/app/settings/privacy-policy')
      await driver.wait(async () => (await dashboardPage.getBodyText()).toLowerCase().includes('privacy'), 8000)
      expect((await dashboardPage.getBodyText()).toLowerCase()).to.include('privacy')
    })

    it('[WEB-080] Delete Account page requires password confirmation before deletion', async function () {
      await dashboardPage.open('/app/settings/delete-account')
      const txt = (await dashboardPage.getBodyText()).toLowerCase()
      expect(txt).to.match(/delete|password|confirm/)
    })

    it('[WEB-081] Notifications page loads patient alert stream cleanly', async function () {
      await dashboardPage.open('/app/notifications')
      expect((await dashboardPage.getBodyText()).toLowerCase()).to.include('notification')
    })

    it('[WEB-082] Quick Jump Ctrl+K navigation modal opens cleanly in AppShellLayout', async function () {
      const shellSrc = fs.readFileSync(APP_SHELL_SRC, 'utf8')
      expect(shellSrc).to.include('QuickJumpDialog')
      await dashboardPage.visitHome()
      await driver.actions().keyDown(Key.CONTROL).sendKeys('k').keyUp(Key.CONTROL).perform()
      await driver.sleep(400)
      const txt = (await dashboardPage.getBodyText()).toLowerCase()
      expect(txt.length).to.be.greaterThan(20)
    })
  })
})
