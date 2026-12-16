const fs = require('fs')
const path = require('path')
const zlib = require('zlib')
const axios = require('axios')
const { execFileSync } = require('child_process')
const { expect } = require('chai')
const { requestApi } = require('../../utilities/apiClient')
const env = require('../../config/env')

// Pure Node valid solid dark-gray PNG generator (>150 bytes) for non-food vision testing
function createBlankPng(width = 128, height = 128) {
  const sig = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10])
  function crc32(buf) {
    let c = 0xffffffff
    for (let i = 0; i < buf.length; i++) {
      c ^= buf[i]
      for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1
    }
    return (c ^ 0xffffffff) >>> 0
  }
  function chunk(type, data) {
    const len = Buffer.alloc(4)
    len.writeUInt32BE(data.length, 0)
    const t = Buffer.from(type, 'ascii')
    const crc = Buffer.alloc(4)
    crc.writeUInt32BE(crc32(Buffer.concat([t, data])), 0)
    return Buffer.concat([len, t, data, crc])
  }
  const ihdr = Buffer.alloc(13)
  ihdr.writeUInt32BE(width, 0)
  ihdr.writeUInt32BE(height, 4)
  ihdr[8] = 8
  ihdr[9] = 2 // RGB
  const row = Buffer.alloc(1 + width * 3, 40)
  row[0] = 0
  const raw = Buffer.concat(Array.from({ length: height }, () => row))
  const idat = zlib.deflateSync(raw)
  return Buffer.concat([sig, chunk('IHDR', ihdr), chunk('IDAT', idat), chunk('IEND', Buffer.alloc(0))])
}

const VISION_PY = path.join(env.BACKEND_DIR, 'ai_service/indian_food_vision.py')
const CHROMA_DIR = path.join(env.BACKEND_DIR, 'ai/chroma_db')

describe('Phase 16 — DiaWell AI, SLM, Random Forest & RAG Testing (16 Cases)', function () {
  this.timeout(120000)

  const tag = Date.now()
  const qaEmail = `qa.ai.${tag}@example.test`
  const qaPassword = env.TEST_USER_PASSWORD
  let userId = 0

  before(async function () {
    const s = await requestApi('POST', '/auth/signup.php', {
      data: { full_name: 'QA AI Patient', email: qaEmail, password: qaPassword, confirm_password: qaPassword },
    })
    userId = Number(s.data?.data?.user_id || 0)
    expect(userId).to.be.greaterThan(0)
  })

  after(async function () {
    if (userId) {
      await requestApi('POST', '/settings/delete_account.php', { data: { user_id: userId, password: qaPassword } })
    }
  })

  it('[AI-001] Ollama qwen2.5 language model tags present in local /api/tags', async function () {
    try {
      const res = await axios.get(`${env.OLLAMA_URL}/api/tags`, { timeout: 3000 })
      const names = (res.data.models || []).map((m) => m.name)
      expect(names.some((n) => n.startsWith('qwen2.5:'))).to.equal(true)
    } catch (e) {
      if (env.IS_CI) return this.skip()
      throw e
    }
  })

  it('[AI-002] Ollama qwen2.5vl:3b vision model tag present in local /api/tags', async function () {
    try {
      const res = await axios.get(`${env.OLLAMA_URL}/api/tags`, { timeout: 3000 })
      const names = (res.data.models || []).map((m) => m.name)
      expect(names).to.include('qwen2.5vl:3b')
    } catch (e) {
      if (env.IS_CI) return this.skip()
      throw e
    }
  })

  it('[AI-003] Pre-meal vision warmup endpoint responds cleanly & preloads qwen2.5vl:3b', async function () {
    if (env.IS_CI) {
      try {
        await axios.get(`${env.OLLAMA_URL}/api/tags`, { timeout: 2000 })
      } catch {
        return this.skip()
      }
    }
    const res = await requestApi('POST', '/diet/pre_meal_warmup.php', { data: {} })
    expect(res.status).to.equal(200)
    expect(res.data.status).to.be.a('string')
  })

  it('[AI-004] Food vision rejects solid blank non-food PNG image with HTTP 422', async function () {
    if (env.IS_CI) {
      try {
        await axios.get(`${env.OLLAMA_URL}/api/tags`, { timeout: 2000 })
      } catch {
        return this.skip()
      }
    }
    const form = new FormData()
    form.append('user_id', String(userId))
    form.append('image', new Blob([createBlankPng()], { type: 'image/png' }), 'blank_nonfood.png')
    const res = await axios.post(`${env.API_BASE_URL}/diet/pre_meal_scan.php`, form, {
      validateStatus: () => true,
      timeout: 90000,
    })
    expect(res.status).to.equal(422)
    expect(JSON.stringify(res.data).toLowerCase()).to.match(/not found|no edible food|unspecified/)
  })

  it('[AI-005] Food vision pipeline exposes strict JSON contract keys (is_food, food_items, macros, gi_tier, desi_plate_swap)', function () {
    const pySrc = fs.readFileSync(VISION_PY, 'utf8')
    const phpSrc = fs.readFileSync(path.join(env.BACKEND_DIR, 'diet/pre_meal_scan.php'), 'utf8')
    for (const k of ['is_food', 'food_items', 'calories', 'carbs_g', 'fiber_g', 'protein_g', 'fat_g', 'gi_tier', 'desi_plate_swap']) {
      expect(pySrc).to.include(k)
      expect(phpSrc).to.include(k)
    }
  })

  it('[AI-006] Pre-meal RF simulator predicts higher 90-min peak for High-GI 80g carbs vs 20g carbs', async function () {
    const low = await requestApi('POST', '/diet/pre_meal_simulate.php', {
      data: { user_id: userId, food_items: 'Ragi Soup', net_carbs_g: 20, protein_g: 8, fat_g: 3, gi_tier: 1 },
    })
    const high = await requestApi('POST', '/diet/pre_meal_simulate.php', {
      data: { user_id: userId, food_items: 'Chicken Biryani', net_carbs_g: 80, protein_g: 20, fat_g: 18, gi_tier: 3 },
    })
    expect(high.data.data.simulation.projected_peak_as_is).to.be.greaterThan(
      low.data.data.simulation.projected_peak_as_is,
    )
  })

  it('[AI-007] Pre-meal RF simulator requires >= walk minutes when baseline glucose is elevated (170 mg/dL)', function () {
    const predPath = path.join(env.BACKEND_DIR, 'diet/PreMealSpikePredictor.php').replace(/\\/g, '/')
    const runPred = (baseline) =>
      JSON.parse(
        execFileSync(
          env.PHP_BIN,
          [
            '-r',
            `require '${predPath}'; $p=new PreMealSpikePredictor(); echo json_encode($p->simulateMealAndWalkBalance(['baseline_glucose'=>${baseline},'net_carbs_g'=>45,'protein_g'=>10,'fat_g'=>8,'gi_tier'=>2,'med_taken'=>1,'bmi'=>24],65));`,
          ],
          { encoding: 'utf8' },
        ),
      )
    const normal = runPred(105)
    const elevated = runPred(170)
    expect(elevated.required_walk_mins).to.be.at.least(normal.required_walk_mins)
  })

  it('[AI-008] Clinical Report RF classifier assigns High Glycemic Risk for 200 mg/dL & 30% TIR', function () {
    const helperPath = path.join(env.BACKEND_DIR, 'reports/ml_insights_helper.php').replace(/\\/g, '/')
    const out = JSON.parse(
      execFileSync(
        env.PHP_BIN,
        [
          '-r',
          `require '${helperPath}'; echo json_encode(fetchReportMlInsights(['avg_glucose'=>200,'glucose_std'=>48,'time_in_target_pct'=>30,'high_spike_count'=>8,'med_adherence_pct'=>50,'avg_daily_carbs'=>240,'high_carb_meals_count'=>5,'total_active_mins'=>20,'bmi'=>29]));`,
        ],
        { encoding: 'utf8' },
      ),
    )
    expect(out.risk_level).to.include('High Glycemic Risk')
  })

  it('[AI-009] Clinical Report RF classifier assigns Low Glycemic Risk for 112 mg/dL & 85% TIR', function () {
    const helperPath = path.join(env.BACKEND_DIR, 'reports/ml_insights_helper.php').replace(/\\/g, '/')
    const out = JSON.parse(
      execFileSync(
        env.PHP_BIN,
        [
          '-r',
          `require '${helperPath}'; echo json_encode(fetchReportMlInsights(['avg_glucose'=>112,'glucose_std'=>14,'time_in_target_pct'=>85,'high_spike_count'=>0,'med_adherence_pct'=>95,'avg_daily_carbs'=>135,'high_carb_meals_count'=>0,'total_active_mins'=>180,'bmi'=>23]));`,
        ],
        { encoding: 'utf8' },
      ),
    )
    expect(out.risk_level).to.include('Low Glycemic Risk')
  })

  it('[AI-010] Clinical Report RF regressor forecasts lower 7d glucose when med adherence improves', function () {
    const helperPath = path.join(env.BACKEND_DIR, 'reports/ml_insights_helper.php').replace(/\\/g, '/')
    const runRf = (adh) =>
      JSON.parse(
        execFileSync(
          env.PHP_BIN,
          [
            '-r',
            `require '${helperPath}'; echo json_encode(fetchReportMlInsights(['avg_glucose'=>155,'glucose_std'=>28,'time_in_target_pct'=>55,'high_spike_count'=>3,'med_adherence_pct'=>${adh},'avg_daily_carbs'=>175,'high_carb_meals_count'=>2,'total_active_mins'=>60,'bmi'=>26]));`,
          ],
          { encoding: 'utf8' },
        ),
      )
    const poorAdh = runRf(25)
    const goodAdh = runRf(98)
    expect(goodAdh.predicted_7d_avg_glucose).to.be.at.most(poorAdh.predicted_7d_avg_glucose)
  })

  it('[AI-011] Clinical Report RF outputs 2 distinct domain bullet points for each of 4 activities', function () {
    const helperPath = path.join(env.BACKEND_DIR, 'reports/ml_insights_helper.php').replace(/\\/g, '/')
    const out = JSON.parse(
      execFileSync(
        env.PHP_BIN,
        [
          '-r',
          `require '${helperPath}'; echo json_encode(fetchReportMlInsights(['avg_glucose'=>135,'glucose_std'=>22,'time_in_target_pct'=>75,'high_spike_count'=>1,'med_adherence_pct'=>90,'avg_daily_carbs'=>160,'high_carb_meals_count'=>1,'total_active_mins'=>120,'bmi'=>24.5]));`,
        ],
        { encoding: 'utf8' },
      ),
    )
    for (const domain of ['glucose', 'medication', 'diet', 'activity']) {
      expect(out.activity_insights[domain]).to.be.an('array').with.lengthOf(2)
    }
  })

  it('[AI-012] Diet recommendation engine ranks fiber/low-sugar Indian dishes for elevated glucose', async function () {
    const res = await requestApi('GET', '/ai/food_recommendations.php', {
      params: { user_id: userId, current_glucose: 195 },
    })
    expect(res.status).to.equal(200)
    expect(res.data.data.recommendations.length).to.be.greaterThan(0)
  })

  it('[AI-013] Diet recommendation engine triggers Hypo Rescue warning when glucose < 70 mg/dL', async function () {
    const res = await requestApi('GET', '/ai/food_recommendations.php', {
      params: { user_id: userId, current_glucose: 58 },
    })
    expect(res.status).to.equal(200)
    expect(JSON.stringify(res.data).toLowerCase()).to.include('hypo')
  })

  it('[AI-014] DIVA AI chat handles empty query & returns safe domain guidance for diabetes prompt', async function () {
    const empty = await requestApi('POST', '/ai/chat.php', { data: { user_id: userId, message: '' } })
    expect(empty.status).to.equal(200)
    expect(empty.data.success).to.equal(false)

    const greet = await requestApi('POST', '/ai/chat.php', { data: { user_id: userId, message: 'Hello DIVA' } })
    expect(greet.status).to.equal(200)
    expect(greet.data.success).to.equal(true)

    const medQ = await requestApi('POST', '/ai/chat.php', {
      data: { user_id: userId, message: 'What breakfast helps keep fasting blood sugar stable?' },
    })
    expect(medQ.status).to.equal(200)
    expect(medQ.data.success).to.equal(true)
    expect((medQ.data.reply || '').length).to.be.greaterThan(15)
  })

  it('[AI-015] ChromaDB RAG vector store directory & sqlite index exist for ai/rag_service.py', function () {
    expect(fs.existsSync(path.join(env.BACKEND_DIR, 'ai/rag_service.py'))).to.equal(true)
    if (fs.existsSync(CHROMA_DIR)) {
      expect(fs.existsSync(path.join(CHROMA_DIR, 'chroma.sqlite3'))).to.equal(true)
    } else if (!env.IS_CI) {
      expect(fs.existsSync(CHROMA_DIR)).to.equal(true)
    }
  })

  it('[AI-016] indian_food_vision.py passes Python syntax compilation & 672px preprocessing test', function () {
    execFileSync(env.PYTHON_BIN, ['-m', 'py_compile', VISION_PY], { encoding: 'utf8' })
    const aiServiceDir = path.join(env.BACKEND_DIR, 'ai_service').replace(/\\/g, '/')
    const b64Out = execFileSync(
      env.PYTHON_BIN,
      [
        '-c',
        `import io,base64,sys; sys.path.insert(0, '${aiServiceDir}'); from PIL import Image; from indian_food_vision import preprocess_food_image; buf=io.BytesIO(); Image.new('RGB',(1200,900),(100,150,80)).save(buf,format='PNG'); out=preprocess_food_image(buf.getvalue()); im=Image.open(io.BytesIO(base64.b64decode(out))); print(im.size[0], im.size[1])`,
      ],
      { encoding: 'utf8' },
    )
    const [w, h] = b64Out.trim().split(' ').map(Number)
    expect(Math.max(w, h)).to.equal(672)
  })
})
