'use client'

import { useState, useEffect, useRef } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card } from '@/components/ui/card'
import { ScrollArea } from '@/components/ui/scroll-area'
import { MessageCircle, X, Send, Moon, Sun, Loader2 } from 'lucide-react'

interface Message {
  id: string
  role: 'user' | 'bot'
  content: string
  timestamp: Date
  confidence?: number
  sources?: string[]
  suggested_follow_up?: string
  metadata?: {
    response_type?: string
    knowledge_base_used?: boolean
    conversation_context_maintained?: boolean
    processing_time?: string
  }
}

interface AgentResponse {
  response: string
  confidence: number
  sources: string[]
  suggested_follow_up: string
  metadata: {
    response_type: string
    knowledge_base_used: boolean
    conversation_context_maintained: boolean
    processing_time: string
  }
}

export default function HomePage() {
  const [isOpen, setIsOpen] = useState(false)
  const [isDarkMode, setIsDarkMode] = useState(true)
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      role: 'bot',
      content: 'Welcome to Lyzr.ai Support! How can I assist you today?',
      timestamp: new Date(),
      metadata: {
        response_type: 'informational',
        knowledge_base_used: false,
        conversation_context_maintained: false,
        processing_time: '0ms'
      }
    }
  ])
  const [inputValue, setInputValue] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [sessionId] = useState(() => `session_${Date.now()}`)
  const scrollRef = useRef<HTMLDivElement>(null)

  // Auto-scroll to latest message
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollIntoView({ behavior: 'smooth' })
    }
  }, [messages])

  // Handle sending message
  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!inputValue.trim() || isLoading) return

    const userMessage: Message = {
      id: `msg_${Date.now()}`,
      role: 'user',
      content: inputValue,
      timestamp: new Date()
    }

    setMessages(prev => [...prev, userMessage])
    setInputValue('')
    setIsLoading(true)

    try {
      const response = await fetch('/api/agent', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: inputValue,
          agent_id: '68fd7bb571c6b27d6c8eb93d',
          session_id: sessionId,
          conversation_history: messages.map(m => ({
            role: m.role,
            content: m.content
          }))
        })
      })

      const data = await response.json()

      if (data.success) {
        const agentResponse = data.response as AgentResponse

        const botMessage: Message = {
          id: `msg_${Date.now()}_bot`,
          role: 'bot',
          content: agentResponse.response || 'Unable to process your request',
          timestamp: new Date(),
          confidence: agentResponse.confidence,
          sources: agentResponse.sources,
          suggested_follow_up: agentResponse.suggested_follow_up,
          metadata: agentResponse.metadata
        }

        setMessages(prev => [...prev, botMessage])
      } else {
        const errorMessage: Message = {
          id: `msg_${Date.now()}_error`,
          role: 'bot',
          content: 'Sorry, I encountered an error processing your request. Please try again.',
          timestamp: new Date(),
          metadata: {
            response_type: 'error',
            knowledge_base_used: false,
            conversation_context_maintained: false,
            processing_time: '0ms'
          }
        }
        setMessages(prev => [...prev, errorMessage])
      }
    } catch (error) {
      const errorMessage: Message = {
        id: `msg_${Date.now()}_error`,
        role: 'bot',
        content: 'Connection error. Please check your connection and try again.',
        timestamp: new Date(),
        metadata: {
          response_type: 'error',
          knowledge_base_used: false,
          conversation_context_maintained: false,
          processing_time: '0ms'
        }
      }
      setMessages(prev => [...prev, errorMessage])
    } finally {
      setIsLoading(false)
    }
  }

  const bgClass = isDarkMode ? 'bg-gray-900 text-white' : 'bg-white text-gray-900'
  const cardBgClass = isDarkMode ? 'bg-gray-800 border-gray-700' : 'bg-gray-50 border-gray-200'
  const userBubbleClass = isDarkMode ? 'bg-blue-600' : 'bg-blue-500'
  const botBubbleClass = isDarkMode ? 'bg-gray-700' : 'bg-gray-100'
  const inputBgClass = isDarkMode ? 'bg-gray-800 border-gray-700 text-white' : 'bg-white border-gray-300'
  const inputPlaceholderClass = isDarkMode ? 'placeholder-gray-400' : 'placeholder-gray-500'

  return (
    <div className={`min-h-screen ${isDarkMode ? 'bg-gray-900' : 'bg-gray-50'}`}>
      {/* Main content area */}
      <div className={`flex items-center justify-center min-h-screen ${bgClass}`}>
        <div className="text-center">
          <h1 className={`text-4xl font-bold mb-4 ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
            Lyzr.ai Support
          </h1>
          <p className={isDarkMode ? 'text-gray-300 text-lg' : 'text-gray-600 text-lg'}>
            Click the chat widget to get started
          </p>
        </div>
      </div>

      {/* Floating Chat Widget */}
      <div className="fixed bottom-6 right-6 z-50">
        {/* Chat Window */}
        {isOpen && (
          <div
            className={`absolute bottom-20 right-0 ${cardBgClass} border rounded-lg shadow-2xl flex flex-col w-96 h-[600px] animate-in slide-in-from-bottom-5 duration-300`}
          >
            {/* Header */}
            <div className={`${isDarkMode ? 'bg-blue-600' : 'bg-blue-500'} p-4 rounded-t-lg flex items-center justify-between`}>
              <div className="flex items-center gap-2">
                <MessageCircle size={20} className="text-white" />
                <h2 className="text-white font-semibold">Lyzr.ai Chatbot</h2>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setIsDarkMode(!isDarkMode)}
                  className="p-1 hover:bg-white/20 rounded transition-colors"
                  title="Toggle dark mode"
                >
                  {isDarkMode ? <Sun size={18} /> : <Moon size={18} />}
                </button>
                <button
                  onClick={() => setIsOpen(false)}
                  className="p-1 hover:bg-white/20 rounded transition-colors"
                >
                  <X size={20} />
                </button>
              </div>
            </div>

            {/* Messages Area */}
            <ScrollArea className="flex-1 p-4 overflow-hidden">
              <div className="space-y-4">
                {messages.map((msg) => (
                  <div
                    key={msg.id}
                    className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                  >
                    <div
                      className={`rounded-lg px-4 py-3 max-w-xs break-words ${
                        msg.role === 'user'
                          ? `${userBubbleClass} text-white`
                          : `${botBubbleClass} ${isDarkMode ? 'text-gray-100' : 'text-gray-900'}`
                      }`}
                    >
                      <p className="text-sm">{msg.content}</p>
                      {msg.metadata?.processing_time && msg.role === 'bot' && (
                        <p className={`text-xs mt-2 ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                          {msg.metadata.processing_time}
                        </p>
                      )}
                      {msg.sources && msg.sources.length > 0 && msg.role === 'bot' && (
                        <div className={`text-xs mt-2 ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                          <p className="font-semibold">Sources:</p>
                          {msg.sources.map((source, idx) => (
                            <p key={idx}>{source}</p>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                ))}
                {isLoading && (
                  <div className="flex justify-start">
                    <div className={`rounded-lg px-4 py-3 ${botBubbleClass}`}>
                      <div className="flex items-center gap-2">
                        <Loader2 size={16} className="animate-spin" />
                        <span className="text-sm">Processing...</span>
                      </div>
                    </div>
                  </div>
                )}
                <div ref={scrollRef} />
              </div>
            </ScrollArea>

            {/* Input Area */}
            <div className={`border-t ${isDarkMode ? 'border-gray-700' : 'border-gray-200'} p-4`}>
              <form onSubmit={handleSendMessage} className="flex gap-2">
                <Input
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  placeholder="Type your message..."
                  disabled={isLoading}
                  className={`${inputBgClass} ${inputPlaceholderClass} rounded border`}
                />
                <Button
                  type="submit"
                  disabled={isLoading || !inputValue.trim()}
                  className={`${
                    isDarkMode ? 'bg-blue-600 hover:bg-blue-700' : 'bg-blue-500 hover:bg-blue-600'
                  } text-white px-3`}
                >
                  <Send size={18} />
                </Button>
              </form>
            </div>
          </div>
        )}

        {/* Floating Widget Button */}
        <button
          onClick={() => setIsOpen(!isOpen)}
          className={`${
            isDarkMode
              ? 'bg-blue-600 hover:bg-blue-700 shadow-lg'
              : 'bg-blue-500 hover:bg-blue-600 shadow-lg'
          } text-white p-4 rounded-full transition-all duration-200 transform hover:scale-110 ${
            isOpen ? 'hidden' : 'flex items-center justify-center'
          }`}
          title="Open chat"
        >
          <MessageCircle size={24} />
        </button>
      </div>
    </div>
  )
}
