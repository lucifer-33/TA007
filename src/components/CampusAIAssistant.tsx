"use client"

import { useState, useRef, useEffect } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Bot, Send, Sparkles, Calendar, MapPin, Bell, User, Zap, Clock } from "lucide-react"

interface Message {
  id: number
  text: string
  sender: "user" | "ai"
  timestamp: Date
}

interface CampusAIAssistantProps {
  userRole: "student" | "faculty" | "admin" | null
  collegeId: string
}

export function CampusAIAssistant({ userRole, collegeId }: CampusAIAssistantProps) {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 1,
      text: `Hello ${collegeId}! I'm your Campus Brain AI Assistant. I have access to real-time campus data and can help you with:\n\n• Class schedules & room locations\n• Study space availability\n• Event information & registration\n• Campus navigation & facilities\n• Notices & announcements\n\nWhat would you like to know?`,
      sender: "ai",
      timestamp: new Date(),
    },
  ])
  const [inputValue, setInputValue] = useState("")
  const [isTyping, setIsTyping] = useState(false)
  const messagesEndRef = useRef<HTMLDivElement>(null)

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages, isTyping])

  const quickCommands = [
    {
      icon: Calendar,
      label: "Today's Classes",
      command: "Show my class schedule for today",
      gradient: "from-amber-500 to-orange-600",
    },
    {
      icon: MapPin,
      label: "Find Study Room",
      command: "Find available study rooms right now",
      gradient: "from-green-500 to-teal-600",
    },
    {
      icon: Bell,
      label: "Latest Notices",
      command: "Show me the latest campus notices",
      gradient: "from-orange-500 to-amber-600",
    },
    {
      icon: Clock,
      label: "Library Hours",
      command: "What are the library hours today?",
      gradient: "from-blue-500 to-teal-600",
    },
  ]

  const handleSendMessage = (text: string) => {
    if (!text.trim()) return

    const userMessage: Message = {
      id: messages.length + 1,
      text,
      sender: "user",
      timestamp: new Date(),
    }

    setMessages([...messages, userMessage])
    setInputValue("")
    setIsTyping(true)

    setTimeout(
      () => {
        const aiResponse: Message = {
          id: messages.length + 2,
          text: generateAIResponse(text, userRole),
          sender: "ai",
          timestamp: new Date(),
        }
        setMessages((prev) => [...prev, aiResponse])
        setIsTyping(false)
      },
      1500 + Math.random() * 1000,
    )
  }

  const generateAIResponse = (query: string, role: "student" | "faculty" | "admin" | null): string => {
    const lowerQuery = query.toLowerCase()

    if (lowerQuery.includes("schedule") || lowerQuery.includes("class") || lowerQuery.includes("today")) {
      if (role === "student") {
        return "**Your Schedule for Today (Friday, Jan 16):**\n\n• **09:00 AM** - Data Structures & Algorithms\n   Lab 301 | Prof. Kumar\n\n• **11:30 AM** - Machine Learning Fundamentals\n   CR 204 | Dr. Sharma\n\n• **02:00 PM** - Web Development Workshop\n   Lab 105 | Prof. Patel\n\nAll classes confirmed. Need directions to any room?"
      } else if (role === "faculty") {
        return "**Your Teaching Schedule Today:**\n\n• **10:00 AM** - DSA Lecture (SE-A)\n   Lab 301 | 45 students\n\n• **01:00 PM** - Advanced Algorithms (TE-B)\n   CR 205 | 52 students\n\nWould you like to upload materials or view attendance?"
      }
    }

    if (lowerQuery.includes("study room") || lowerQuery.includes("space") || lowerQuery.includes("available")) {
      return "**Available Study Spaces Right Now:**\n\n**Library Reading Room A**\n   • Capacity: 30 (18 occupied)\n   • Silent study area\n   • Available until 6:00 PM\n\n**Discussion Room 301**\n   • Capacity: 8 (0 occupied)\n   • Group work friendly\n   • Available until 4:00 PM\n\n**Innovation Lab**\n   • Capacity: 25 (12 occupied)\n   • Project workspace\n   • Available until 7:00 PM\n\nShall I book one for you?"
    }

    if (lowerQuery.includes("notice") || lowerQuery.includes("announcement")) {
      return "**Latest Campus Notices:**\n\n**HIGH PRIORITY**\n• GDG Hackathon Registration Open\n   Posted 2h ago | Deadline: Jan 20\n\n**FACILITY UPDATE**\n• Library Hours Extended This Week\n   Posted 5h ago | Open until 10:00 PM\n\n**EVENT**\n• Sports Day Schedule Released\n   Posted 1d ago | Date: Jan 22\n\nTap any notice for full details or ask me about a specific one!"
    }

    if (lowerQuery.includes("library")) {
      return "**Library Information:**\n\n**Today's Hours:**\n8:00 AM - 10:00 PM (Extended for exam prep)\n\n**Current Status:**\n• Reading Rooms: 65% occupied\n• Available seats: 45\n• Computer Lab: Open\n\n**Popular Sections:**\n• Technical Books - 2nd Floor\n• Digital Resources - 1st Floor\n• Quiet Zones - 3rd Floor\n\nNeed help finding a specific book or resource?"
    }

    if (lowerQuery.includes("event") || lowerQuery.includes("fest") || lowerQuery.includes("hackathon")) {
      return "**Upcoming Campus Events:**\n\n**GDG Tech Hackathon**\n   Jan 18-19 | 24 hours\n   Innovation Center\n   120 registered\n   Prizes worth Rs.50,000\n\n**TCS Placement Drive**\n   Jan 20 | 9:00 AM\n   Seminar Hall\n   85 students eligible\n\n**Alumni Tech Talk**\n   Jan 21 | 3:00 PM\n   Auditorium\n\nWant to register for any event?"
    }

    if (
      lowerQuery.includes("navigate") ||
      lowerQuery.includes("direction") ||
      lowerQuery.includes("where") ||
      lowerQuery.includes("location")
    ) {
      return '**Campus Navigation Help:**\n\nI can help you find:\n• Classrooms & Labs\n• Administrative offices\n• Canteens & cafeterias\n• Sports facilities\n• Parking areas\n\nWhich location are you looking for? You can also ask:\n• "Where is Lab 301?"\n• "How do I get to the library?"\n• "Show me the nearest cafeteria"'
    }

    if (role === "admin") {
      return "**Admin Quick Actions:**\n\nSystem Status:\n• Active users: 1,245\n• Pending approvals: 20\n• Critical issues: 4\n\nQuick Links:\n• Approve space requests\n• View escalated issues\n• Generate reports\n• System settings\n\nWhat would you like to manage?"
    }

    return `I understand your query about "${query}". As your Campus Brain AI, I can help you with:\n\n• Class schedules & timetables\n• Room availability & bookings\n• Event information & registration\n• Campus navigation\n• Notices & announcements\n• Library & facility hours\n\nCould you please be more specific about what you'd like to know?`
  }

  const handleQuickCommand = (command: string) => {
    handleSendMessage(command)
  }

  return (
    <div>
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
        <div className="flex items-center gap-5 mb-4">
          <motion.div
            animate={{
              rotate: [0, 10, -10, 10, 0],
              scale: [1, 1.05, 1],
            }}
            transition={{
              duration: 3,
              repeat: Number.POSITIVE_INFINITY,
              repeatDelay: 2,
            }}
            className="w-20 h-20 rounded-3xl bg-gradient-to-br from-amber-500 via-orange-500 to-blue-500 flex items-center justify-center shadow-2xl"
          >
            <Sparkles className="w-10 h-10 text-white" />
          </motion.div>
          <div>
            <h2 className="text-4xl font-bold text-[#1a2744]">Campus AI Assistant</h2>
            <p className="text-[#1a2744]/70 text-lg">Your intelligent 24/7 campus companion</p>
          </div>
        </div>
      </motion.div>

      {/* Quick Commands */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="mb-6"
      >
        <div className="flex items-center gap-3 mb-4">
          <Zap className="w-6 h-6 text-amber-600" />
          <h3 className="text-xl font-bold text-[#1a2744]">Quick Commands</h3>
        </div>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {quickCommands.map((cmd, index) => {
            const Icon = cmd.icon
            return (
              <motion.button
                key={index}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 + index * 0.05 }}
                whileHover={{ scale: 1.05, y: -4 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => handleQuickCommand(cmd.command)}
                className={`p-5 rounded-2xl bg-gradient-to-br ${cmd.gradient} text-white shadow-xl hover:shadow-2xl transition-all text-left group`}
              >
                <Icon className="w-8 h-8 mb-3 group-hover:scale-110 transition-transform" />
                <p className="font-bold text-sm">{cmd.label}</p>
              </motion.button>
            )
          })}
        </div>
      </motion.div>

      {/* Chat Container */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="backdrop-blur-xl bg-gradient-to-br from-white/95 to-amber-50/90 rounded-3xl border-2 border-amber-100 shadow-2xl overflow-hidden"
      >
        {/* Messages Area */}
        <div className="h-[550px] overflow-y-auto p-8 space-y-5 bg-gradient-to-b from-amber-50/30 to-white/50">
          <AnimatePresence>
            {messages.map((message, index) => (
              <motion.div
                key={message.id}
                initial={{ opacity: 0, y: 20, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ duration: 0.3 }}
                className={`flex ${message.sender === "user" ? "justify-end" : "justify-start"}`}
              >
                <div
                  className={`flex gap-4 max-w-[85%] ${message.sender === "user" ? "flex-row-reverse" : "flex-row"}`}
                >
                  {/* Avatar */}
                  <motion.div
                    whileHover={{ scale: 1.15, rotate: 5 }}
                    className={`flex-shrink-0 w-12 h-12 rounded-2xl flex items-center justify-center shadow-lg ${
                      message.sender === "ai"
                        ? "bg-gradient-to-br from-amber-500 to-orange-500"
                        : "bg-gradient-to-br from-blue-500 to-teal-500"
                    }`}
                  >
                    {message.sender === "ai" ? (
                      <Bot className="w-6 h-6 text-white" />
                    ) : (
                      <User className="w-6 h-6 text-white" />
                    )}
                  </motion.div>

                  {/* Message Bubble */}
                  <motion.div
                    whileHover={{ scale: 1.01 }}
                    className={`rounded-3xl p-5 shadow-lg ${
                      message.sender === "ai"
                        ? "bg-gradient-to-br from-white to-amber-50 border-2 border-amber-200"
                        : "bg-gradient-to-br from-amber-500 to-orange-600 text-white"
                    }`}
                  >
                    <p
                      className={`text-sm whitespace-pre-line leading-relaxed ${
                        message.sender === "ai" ? "text-[#1a2744]" : "text-white"
                      }`}
                    >
                      {message.text}
                    </p>
                    <p className={`text-xs mt-3 ${message.sender === "ai" ? "text-[#1a2744]/50" : "text-white/80"}`}>
                      {message.timestamp.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                    </p>
                  </motion.div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>

          {/* Typing Indicator */}
          {isTyping && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="flex justify-start"
            >
              <div className="flex gap-4 max-w-[85%]">
                <div className="flex-shrink-0 w-12 h-12 rounded-2xl bg-gradient-to-br from-amber-500 to-orange-500 flex items-center justify-center shadow-lg">
                  <Bot className="w-6 h-6 text-white" />
                </div>
                <div className="rounded-3xl p-5 bg-gradient-to-br from-white to-amber-50 border-2 border-amber-200 shadow-lg">
                  <div className="flex gap-2">
                    {[0, 1, 2].map((i) => (
                      <motion.div
                        key={i}
                        className="w-2.5 h-2.5 rounded-full bg-amber-500"
                        animate={{
                          y: [0, -10, 0],
                          opacity: [1, 0.5, 1],
                        }}
                        transition={{
                          duration: 0.6,
                          repeat: Number.POSITIVE_INFINITY,
                          delay: i * 0.1,
                        }}
                      />
                    ))}
                  </div>
                </div>
              </div>
            </motion.div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Input Area */}
        <div className="border-t-2 border-amber-200 bg-white p-6">
          <form
            onSubmit={(e) => {
              e.preventDefault()
              handleSendMessage(inputValue)
            }}
            className="flex gap-4"
          >
            <input
              type="text"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              placeholder="Ask me anything about campus..."
              className="flex-1 px-6 py-4 rounded-2xl bg-amber-50 border-2 border-amber-200 focus:outline-none focus:ring-2 focus:ring-amber-400 focus:border-transparent transition-all text-[#1a2744] font-medium"
            />
            <motion.button
              type="submit"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              disabled={!inputValue.trim() || isTyping}
              className="px-8 py-4 rounded-2xl bg-gradient-to-r from-amber-500 to-orange-500 text-white font-bold shadow-xl hover:shadow-2xl disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center gap-3"
            >
              <span>Send</span>
              <Send className="w-5 h-5" />
            </motion.button>
          </form>
          <p className="text-xs text-[#1a2744]/50 mt-4 text-center flex items-center justify-center gap-2">
            <Sparkles className="w-4 h-4" />
            Powered by Campus Brain AI • Always learning, always helping
          </p>
        </div>
      </motion.div>
    </div>
  )
}
