const { OpenAIApi } = require('openai')
require('dotenv').config()

const openai = new OpenAIApi({
  apiKey: process.env.OPEN_AI_KEY,
})

module.exports = openai