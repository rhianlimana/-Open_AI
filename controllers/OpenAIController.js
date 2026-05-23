const { OpenAI } = require('openai')
require('dotenv').config()

const openai = new OpenAI({
  apiKey: process.env.OPEN_AI_KEY,
})

const generateAnswer = async (req, res) => {

  const {userInput} = req.body
  
  const response = await openai.chat.completions.create({
    model: 'gpt-3.5-turbo',
    messages: [
      { role: 'system', content: 'You are ChatGPT, a helpful and knowledgeable assistant.' },
      { role: 'user', content: userInput }
    ],
    
    max_tokens: 1000
  })
 
  res.status(200).json({
    response: response.choices[0].message.content
  })
}

module.exports = { generateAnswer }
