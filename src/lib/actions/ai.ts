'use server'

import OpenAI from 'openai'

const openai = new OpenAI({
  apiKey: process.env.GROQ_API_KEY,
  baseURL: 'https://api.groq.com/openai/v1',
})

export async function summarizeNote(content: string) {
  if (!content.trim()) return ""
  
  try {
    const response = await openai.chat.completions.create({
      model: 'llama-3.3-70b-versatile',
      messages: [
        {
          role: 'system',
          content: 'You are a helpful assistant that summarizes notes. Provide a concise summary of the provided text.',
        },
        {
          role: 'user',
          content: content,
        },
      ],
      max_tokens: 500,
    })

    return response.choices[0]?.message?.content || ""
  } catch (error) {
    console.error('AI Summarization failed:', error)
    throw new Error('Failed to summarize note')
  }
}

export async function rewriteNote(content: string, instruction: string) {
  if (!content.trim()) return ""
  
  try {
    const response = await openai.chat.completions.create({
      model: 'llama-3.3-70b-versatile',
      messages: [
        {
          role: 'system',
          content: `You are a helpful assistant that improves text. Instruction: ${instruction || "Improve the grammar, flow, and clarity while maintaining the original meaning."}`,
        },
        {
          role: 'user',
          content: content,
        },
      ],
    })

    return response.choices[0]?.message?.content || ""
  } catch (error) {
    console.error('AI Rewrite failed:', error)
    throw new Error('Failed to rewrite note')
  }
}

export async function generateNoteFromTopic(topic: string) {
  if (!topic.trim()) return ""
  
  try {
    const response = await openai.chat.completions.create({
      model: 'llama-3.3-70b-versatile',
      messages: [
        {
          role: 'system',
          content: 'You are a helpful assistant that generates detailed notes based on a topic. Use Markdown formatting.',
        },
        {
          role: 'user',
          content: `Generate a detailed note about: ${topic}`,
        },
      ],
    })

    return response.choices[0]?.message?.content || ""
  } catch (error) {
    console.error('AI Generation failed:', error)
    throw new Error('Failed to generate note')
  }
}

export async function convertToTodoList(content: string) {
  if (!content.trim()) return ""
  
  try {
    const response = await openai.chat.completions.create({
      model: 'llama-3.3-70b-versatile',
      messages: [
        {
          role: 'system',
          content: 'Convert the following text into a clear, concise Markdown task list (using - [ ] for each item). Only return the checklist.',
        },
        {
          role: 'user',
          content: content,
        },
      ],
    })

    return response.choices[0]?.message?.content || ""
  } catch (error) {
    console.error('AI To-Do conversion failed:', error)
    throw new Error('Failed to convert to to-do list')
  }
}

export async function suggestTags(content: string) {
  if (!content.trim()) return []
  
  try {
    const response = await openai.chat.completions.create({
      model: 'llama-3.3-70b-versatile',
      messages: [
        {
          role: 'system',
          content: 'Suggest 3-5 relevant single-word tags for the following note. Return ONLY the tags separated by commas, no other text.',
        },
        {
          role: 'user',
          content: content,
        },
      ],
    })

    const tagsString = response.choices[0]?.message?.content || ""
    return tagsString.split(',').map(tag => tag.trim()).filter(tag => tag !== "")
  } catch (error) {
    console.error('AI Tag suggestion failed:', error)
    throw new Error('Failed to suggest tags')
  }
}
