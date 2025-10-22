import { NextRequest, NextResponse } from 'next/server'

interface ChatMessage {
  role: 'user' | 'assistant' | 'system'
  content: string
}

function getFallbackResponse(userMessage: string): string {
  const lowerMessage = userMessage.toLowerCase()
  
  // Job search related
  if (lowerMessage.includes('job') || lowerMessage.includes('find') || lowerMessage.includes('search')) {
    return `I can help you find jobs! Here's how to use our job portal:

🔍 **Finding Jobs:**
• Browse the homepage to see all available positions
• Use the search bar to look for specific keywords
• Filter by location, job type, or company
• Click on any job to see full details

📝 **Applying for Jobs:**
• Click "Apply Now" on any job listing
• Fill in your contact information
• Add a brief message about why you're interested
• Submit and wait for employer response

💡 **Pro Tips:**
• Update your profile regularly
• Apply to multiple relevant positions
• Tailor your application to each job
• Follow up if you don't hear back within a week

Is there anything specific about job searching you'd like to know more about?`
  }
  
  // Account related
  if (lowerMessage.includes('account') || lowerMessage.includes('create') || lowerMessage.includes('signup') || lowerMessage.includes('register')) {
    return `Creating an account is easy and gives you access to many features!

📝 **How to Create an Account:**
1. Click "Sign Up" in the top navigation
2. Enter your email address and create a password
3. Fill in your basic information (name, WhatsApp)
4. Verify your email address
5. Complete your profile

✨ **Benefits of Having an Account:**
• Save jobs for later
• Track your application status
• Receive notifications about new jobs
• Apply faster with saved information
• Message employers directly

🔒 **Your Information is Safe:**
• We never share your personal data
• Secure password protection
• Privacy controls for your profile

Need help with any specific step in creating your account?`
  }
  
  // Application related
  if (lowerMessage.includes('apply') || lowerMessage.includes('application')) {
    return `Here's everything you need to know about applying for jobs:

📋 **Application Process:**
1. Find a job you're interested in
2. Click "Apply Now" on the job listing
3. Fill in your personal details
4. Write a compelling cover message
5. Submit your application

💼 **Tips for Strong Applications:**
• Research the company before applying
• Highlight relevant experience
• Keep your message concise and professional
• Check for spelling and grammar errors
• Apply within the first few days of posting

📊 **After Applying:**
• You'll receive a confirmation email
• Track status in your profile dashboard
• Employers typically respond within 3-7 days
• Follow up politely if you don't hear back

🎯 **Standing Out:**
• Customize each application
• Show genuine interest in the role
• Connect your skills to job requirements
• Be professional and enthusiastic

Would you like tips on any specific aspect of job applications?`
  }
  
  // Resume/CV related
  if (lowerMessage.includes('resume') || lowerMessage.includes('cv') || lowerMessage.includes('curriculum')) {
    return `Creating a great resume is crucial for job applications! Here are some key tips:

📄 **Resume Essentials:**
• Clear contact information (name, phone, email, LinkedIn)
• Professional summary or objective
• Work experience with achievements
• Education background
• Relevant skills and certifications

✨ **Best Practices:**
• Keep it to 1-2 pages maximum
• Use a clean, professional format
• Include keywords from job descriptions
• Quantify achievements with numbers
• Proofread carefully for errors

🎯 **Tailoring Your Resume:**
• Read job descriptions carefully
• Highlight relevant experience
• Use industry-specific terminology
• Remove irrelevant information
• Match the company's tone

💡 **What to Include:**
• Action verbs (managed, created, improved)
• Specific results and metrics
• Relevant software/tools
• Professional development
• Volunteer work if applicable

Need help with a specific section of your resume?`
  }
  
  // Interview related
  if (lowerMessage.includes('interview') || lowerMessage.includes('prepare') || lowerMessage.includes('questions')) {
    return `Interview preparation is key to success! Here's how to get ready:

🎯 **Before the Interview:**
• Research the company thoroughly
• Review the job description
• Prepare answers to common questions
• Have questions ready for them
• Test your technology (for virtual interviews)

❓ **Common Interview Questions:**
• "Tell me about yourself"
• "Why do you want this job?"
• "What are your strengths/weaknesses?"
• "Describe a challenge you've overcome"
• "Where do you see yourself in 5 years?"

💼 **During the Interview:**
• Arrive 10-15 minutes early
• Dress professionally
• Maintain good eye contact
• Listen carefully to questions
• Be honest and authentic

📱 **Virtual Interview Tips:**
• Test your internet connection
• Choose a quiet, well-lit space
• Minimize distractions
• Look at the camera, not the screen
• Have a backup device ready

🤝 **After the Interview:**
• Send a thank-you email within 24 hours
• Reiterate your interest
• Mention something specific from the conversation
• Follow up if you don't hear back in a week

Would you like more specific advice for any type of interview?`
  }
  
  // Default response
  return `Hello! I'm here to help you with your job search and career questions. While I'm currently operating in a limited mode, I can still provide assistance with:

🔍 **Job Search Help:**
• Finding and applying for jobs
• Creating a strong profile
• Search tips and strategies

📝 **Application Support:**
• Resume and CV writing tips
• Cover letter advice
• Application best practices

🎯 **Interview Preparation:**
• Common interview questions
• Preparation strategies
• Follow-up etiquette

💼 **Career Guidance:**
• Job search strategies
• Professional development
• Workplace tips

❓ **Platform Help:**
• Using our job portal features
• Account management
• Technical support

Please feel free to ask me about any of these topics, or contact our support team for more personalized assistance!`
}

export async function POST(request: NextRequest) {
  try {
    const { message, conversationHistory = [] }: { message: string; conversationHistory: ChatMessage[] } = await request.json()

    if (!message || typeof message !== 'string') {
      return NextResponse.json(
        { error: 'Message is required and must be a string' },
        { status: 400 }
      )
    }

    // Get OpenAI API key from environment variables
    const apiKey = process.env.OPENAI_API_KEY
    if (!apiKey) {
      console.error('OpenAI API key not configured')
      return NextResponse.json(
        { error: 'AI service not available' },
        { status: 500 }
      )
    }

    console.log('Attempting to call OpenAI API...')

    // Prepare messages for OpenAI API
    const systemMessage: ChatMessage = {
      role: 'system',
      content: `You are a helpful AI assistant for a job portal website. You help users with:
- Finding jobs and understanding job requirements
- Application processes and resume tips
- Account and profile management
- General questions about the platform
- Career advice and interview preparation

Be friendly, professional, and concise. If you don't know something, be honest and suggest contacting support.`
    }

    // Format conversation history
    const formattedHistory: ChatMessage[] = conversationHistory.map(msg => ({
      role: msg.role,
      content: msg.content
    }))

    // Build messages array
    const messages: ChatMessage[] = [
      systemMessage,
      ...formattedHistory.slice(-10), // Keep last 10 messages for context
      { role: 'user', content: message }
    ]

    // Call OpenAI API with timeout
    const controller = new AbortController()
    const timeoutId = setTimeout(() => controller.abort(), 10000) // 10 second timeout

    try {
      const response = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${apiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model: 'gpt-3.5-turbo',
          messages: messages,
          max_tokens: 500,
          temperature: 0.7,
          top_p: 1,
          frequency_penalty: 0,
          presence_penalty: 0,
        }),
        signal: controller.signal,
      })

      clearTimeout(timeoutId)

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}))
        console.error('OpenAI API error:', errorData)
        
        // Check for specific error types
        if (errorData.error?.code === 'unsupported_country_region_territory') {
          // Return a helpful fallback response for region restrictions
          return NextResponse.json({
            response: getFallbackResponse(message),
            timestamp: new Date().toISOString(),
            fallback: true,
            reason: 'region_restriction'
          })
        }
        
        return NextResponse.json(
          { error: 'AI service temporarily unavailable' },
          { status: 500 }
        )
      }

      const data = await response.json()
      const aiResponse = data.choices?.[0]?.message?.content

      if (!aiResponse) {
        console.error('Invalid response from OpenAI:', data)
        return NextResponse.json(
          { error: 'Invalid response from AI service' },
          { status: 500 }
        )
      }

      return NextResponse.json({
        response: aiResponse.trim(),
        timestamp: new Date().toISOString()
      })

    } catch (fetchError) {
      clearTimeout(timeoutId)
      console.error('OpenAI API fetch error:', fetchError)
      
      // Return a fallback response
      return NextResponse.json({
        response: getFallbackResponse(message),
        timestamp: new Date().toISOString(),
        fallback: true,
        reason: 'network_error'
      })
    }

  } catch (error) {
    console.error('Chatbot API error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

export async function GET() {
  return NextResponse.json({
    message: 'Chatbot API is running',
    status: 'active'
  })
}