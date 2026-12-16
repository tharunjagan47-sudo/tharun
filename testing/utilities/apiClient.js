const axios = require('axios')
const env = require('../config/env')

const client = axios.create({
  baseURL: env.API_BASE_URL,
  timeout: 15000,
  validateStatus: () => true,
})

async function requestApi(method, url, { data, params, headers } = {}) {
  const start = Date.now()
  const res = await client.request({ method, url, data, params, headers })
  const durationMs = Date.now() - start
  return { status: res.status, data: res.data, headers: res.headers, durationMs }
}

module.exports = { client, requestApi }
