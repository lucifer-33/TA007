"use client"

import { useState, useRef, useEffect } from "react"
import { motion, AnimatePresence } from "framer-motion"
import {
    Bot,
    Send,
    Mic,
    MicOff,
    X,
    Volume2,
    VolumeX,
    Loader2,
    Sparkles,
    MessageCircle,
} from "lucide-react"
import {
    generateAIContext,
    getAttendanceData,
    getTodaySchedule,
    getFeeStatus,
    getStudySpaces,
    getNotices,
    getUpcomingEvents,
} from "../services/aiDataService"

interface Message {
    role: "user" | "assistant"
    content: string
    timestamp: Date
}

interface FloatingAIAssistantProps {
    studentId?: string
    userName?: string
}

export function FloatingAIAssistant({ studentId, userName }: FloatingAIAssistantProps) {
    const [isOpen, setIsOpen] = useState(false)
    const [messages, setMessages] = useState<Message[]>([
        {
            role: "assistant",
            content: `Hello ${userName || "there"}! 👋 I'm your Campus AI Assistant. You can ask me anything or use voice commands to navigate the app!`,
            timestamp: new Date(),
        },
    ])
    const [inputText, setInputText] = useState("")
    const [isLoading, setIsLoading] = useState(false)
    const [isListening, setIsListening] = useState(false)
    const [isSpeaking, setIsSpeaking] = useState(false)
    const [voiceEnabled, setVoiceEnabled] = useState(true)

    const messagesEndRef = useRef<HTMLDivElement>(null)
    const recognitionRef = useRef<any>(null)
    const synthRef = useRef<SpeechSynthesis | null>(null)

    // Initialize speech recognition
    useEffect(() => {
        if (typeof window !== "undefined") {
            const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition
            synthRef.current = window.speechSynthesis

            if (SpeechRecognition) {
                recognitionRef.current = new SpeechRecognition()
                recognitionRef.current.continuous = false
                recognitionRef.current.interimResults = false
                recognitionRef.current.lang = "en-US"

                recognitionRef.current.onresult = (event: any) => {
                    const transcript = event.results[0][0].transcript
                    setInputText(transcript)
                    setIsListening(false)
                    handleSendMessage(transcript)
                }

                recognitionRef.current.onerror = () => {
                    setIsListening(false)
                }

                recognitionRef.current.onend = () => {
                    setIsListening(false)
                }
            }
        }
    }, [])

    // Auto-scroll to bottom
    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
    }, [messages])

    const handleSendMessage = async (text: string = inputText) => {
        if (!text.trim()) return

        const userMessage: Message = {
            role: "user",
            content: text,
            timestamp: new Date(),
        }

        setMessages((prev) => [...prev, userMessage])
        setInputText("")
        setIsLoading(true)

        try {
            // Check for voice commands
            const response = await processCommand(text)

            if (response) {
                const assistantMessage: Message = {
                    role: "assistant",
                    content: response,
                    timestamp: new Date(),
                }
                setMessages((prev) => [...prev, assistantMessage])

                // Speak response if voice enabled
                if (voiceEnabled && synthRef.current) {
                    speak(response)
                }
            }
        } catch (error) {
            console.error("Error:", error)
            setMessages((prev) => [
                ...prev,
                {
                    role: "assistant",
                    content: "Sorry, I encountered an error. Please try again.",
                    timestamp: new Date(),
                },
            ])
        } finally {
            setIsLoading(false)
        }
    }

    const processCommand = async (text: string): Promise<string> => {
        const lowerText = text.toLowerCase()

        // Check for data queries first
        if (lowerText.includes("attendance") && !lowerText.includes("open")) {
            const attendance = getAttendanceData(studentId || "")
            if (attendance) {
                return `Your current attendance is ${attendance.rate}%. You've attended ${attendance.attended} out of ${attendance.totalClasses} classes. Keep it up! 🎯`
            }
        }

        if (lowerText.includes("schedule") || (lowerText.includes("class") && lowerText.includes("today"))) {
            const schedule = getTodaySchedule(studentId || "")
            return `📚 **Today's Schedule:**\n\n${schedule.map((c) => `• ${c.time} - ${c.subject}\n  Room: ${c.room} | ${c.faculty}`).join('\n\n')}`
        }

        if (lowerText.includes("fee") && !lowerText.includes("open")) {
            const feeStatus = getFeeStatus(studentId || "")
            if (feeStatus) {
                return `💰 **Fee Status:**\n\nTotal: ₹${feeStatus.totalFee.toLocaleString()}\nPaid: ₹${feeStatus.paidAmount.toLocaleString()}\nRemaining: ₹${feeStatus.remaining.toLocaleString()}\nDue Date: ${feeStatus.dueDate}\nStatus: ${feeStatus.status === 'paid' ? '✅ Paid' : '⚠️ Pending'}`
            }
        }

        if (lowerText.includes("study space") || lowerText.includes("study room")) {
            const spaces = getStudySpaces()
            return `🏛️ **Available Study Spaces:**\n\n${spaces.filter((s) => s.available).map((s) => `• ${s.name}\n  ${s.capacity - s.occupied}/${s.capacity} seats free\n  ${s.type} | Available until ${s.availableUntil}`).join('\n\n')}`
        }

        if (lowerText.includes("notice") || lowerText.includes("announcement")) {
            const notices = getNotices()
            return `📢 **Latest Notices:**\n\n${notices.slice(0, 3).map((n) => `• ${n.title}\n  ${n.content}\n  Posted ${n.time}`).join('\n\n')}`
        }

        if (lowerText.includes("event")) {
            const events = getUpcomingEvents()
            return `🎉 **Upcoming Events:**\n\n${events.slice(0, 3).map((e) => `• ${e.name}\n  ${e.date} at ${e.time}\n  Venue: ${e.venue}${e.enrolled ? ' ✅ Enrolled' : ''}`).join('\n\n')}`
        }

        // Voice navigation commands
        if (lowerText.includes("open") || lowerText.includes("go to") || lowerText.includes("show")) {
            if (lowerText.includes("dashboard")) {
                window.location.hash = "#dashboard"
                return "Opening dashboard..."
            }
            if (lowerText.includes("complaint") || lowerText.includes("complain")) {
                window.location.hash = "#complaints"
                return "Opening complaints section..."
            }
            if (lowerText.includes("attendance")) {
                window.location.hash = "#attendance"
                return "Opening attendance records..."
            }
            if (lowerText.includes("note") || lowerText.includes("notes")) {
                window.location.hash = "#notes"
                return "Opening academic notes..."
            }
            if (lowerText.includes("fee") || lowerText.includes("fees")) {
                window.location.hash = "#fees"
                return "Opening fee management..."
            }
            if (lowerText.includes("event")) {
                window.location.hash = "#events"
                return "Opening events calendar..."
            }
            if (lowerText.includes("result")) {
                window.location.hash = "#results"
                return "Opening exam results..."
            }
            if (lowerText.includes("bonafide")) {
                window.location.hash = "#bonafide"
                return "Opening bonafide section..."
            }
            if (lowerText.includes("calendar")) {
                window.location.hash = "#calendar"
                return "Opening calendar..."
            }
            if (lowerText.includes("space")) {
                window.location.hash = "#spaces"
                return "Opening study spaces..."
            }
        }

        // Call Gemini API for everything else
        return await callGeminiAPI(text, studentId)
    }

    const callGeminiAPI = async (prompt: string, context?: string): Promise<string> => {
        try {
            const apiKey = import.meta.env.VITE_GEMINI_API_KEY

            if (!apiKey) {
                return "I'm not configured yet. Please add VITE_GEMINI_API_KEY to your .env file to enable AI features! 🔑\n\nCreate a .env file in your project root and add:\nVITE_GEMINI_API_KEY=your_api_key_here"
            }

            // Generate comprehensive context
            const userContext = generateAIContext(context || studentId || "", userName || "Student")

            const systemPrompt = `You are a helpful, friendly campus assistant for Campus Chaos Coordinator app.

${userContext}

You can help with:
- Answering questions about the student's data (attendance, fees, schedule, etc.)
- Navigating the app (tell them to ask you to "open [section]")
- General campus information
- Study tips and academic advice

Be conversational, helpful, and concise. Use emojis occasionally. Keep responses to 2-4 sentences unless more detail is needed.`

            const response = await fetch(
                `https://generativelanguage.googleapis.com/v1/models/gemini-1.5-pro:generateContent?key=${apiKey}`,
                {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                        contents: [
                            {
                                parts: [{ text: `${systemPrompt}\n\nStudent Question: ${prompt}` }],
                            },
                        ],
                    }),
                }
            )

            const data = await response.json()
            return data.candidates?.[0]?.content?.parts?.[0]?.text || "I couldn't process that. Try again!"
        } catch (error) {
            console.error("Gemini API error:", error)
            return "I'm having trouble connecting. Please check your internet connection. 🌐"
        }
    }

    const speak = (text: string) => {
        if (!synthRef.current || !voiceEnabled) return

        // Stop any ongoing speech
        synthRef.current.cancel()

        const utterance = new SpeechSynthesisUtterance(text)
        utterance.rate = 1.1
        utterance.pitch = 1
        utterance.volume = 1

        utterance.onstart = () => setIsSpeaking(true)
        utterance.onend = () => setIsSpeaking(false)

        synthRef.current.speak(utterance)
    }

    const toggleListening = () => {
        if (!recognitionRef.current) {
            alert("Voice recognition not supported in your browser. Please use Chrome or Edge.")
            return
        }

        if (isListening) {
            recognitionRef.current.stop()
            setIsListening(false)
        } else {
            try {
                recognitionRef.current.start()
                setIsListening(true)
            } catch (error) {
                console.error("Speech recognition error:", error)
            }
        }
    }

    const toggleVoice = () => {
        setVoiceEnabled(!voiceEnabled)
        if (voiceEnabled && synthRef.current) {
            synthRef.current.cancel()
        }
    }

    return (
        <>
            {/* Floating Button - Responsive */}
            <AnimatePresence>
                {!isOpen && (
                    <motion.button
                        initial={{ scale: 0, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        exit={{ scale: 0, opacity: 0 }}
                        whileHover={{ scale: 1.1, y: -4 }}
                        whileTap={{ scale: 0.9 }}
                        onClick={() => setIsOpen(true)}
                        className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-50 w-14 h-14 sm:w-16 sm:h-16 rounded-full bg-gradient-to-r from-purple-500 via-pink-500 to-orange-500 text-white shadow-2xl flex items-center justify-center hover:shadow-purple-500/50 transition-all touch-target"
                    >
                        <motion.div
                            animate={{
                                rotate: [0, 10, -10, 0],
                                y: [0, -2, 0, -2, 0]
                            }}
                            transition={{
                                rotate: { repeat: Infinity, duration: 2 },
                                y: { repeat: Infinity, duration: 1.5 }
                            }}
                        >
                            <Bot className="w-7 h-7 sm:w-8 sm:h-8" />
                        </motion.div>
                        {/* Pulse effect */}
                        <span className="absolute inset-0 rounded-full bg-purple-500 animate-ping opacity-20" />
                        {/* Glow effect */}
                        <span className="absolute inset-0 rounded-full bg-gradient-to-r from-purple-400 to-pink-400 blur-xl opacity-50" />
                    </motion.button>
                )}
            </AnimatePresence>

            {/* Chat Window - Responsive */}
            <AnimatePresence>
                {isOpen && (
                    <motion.div
                        initial={{ opacity: 0, y: 100, scale: 0.8 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 100, scale: 0.8 }}
                        className="fixed bottom-0 right-0 sm:bottom-6 sm:right-6 z-50 w-full h-full sm:w-96 sm:h-[600px] sm:max-h-[80vh] bg-white sm:rounded-3xl shadow-2xl flex flex-col overflow-hidden"
                    >
                        {/* Header */}
                        <div className="bg-gradient-to-r from-purple-500 via-pink-500 to-orange-500 p-4 flex items-center justify-between">
                            <div className="flex items-center gap-3">
                                <div className="relative">
                                    <Bot className="w-6 h-6 text-white" />
                                    {isListening && (
                                        <span className="absolute -top-1 -right-1 w-3 h-3 bg-red-500 rounded-full animate-pulse" />
                                    )}
                                </div>
                                <div>
                                    <h3 className="font-bold text-white">Campus AI Assistant</h3>
                                    <p className="text-xs text-white/80">
                                        {isListening ? "Listening..." : isSpeaking ? "Speaking..." : "Online"}
                                    </p>
                                </div>
                            </div>
                            <div className="flex items-center gap-2">
                                <motion.button
                                    whileTap={{ scale: 0.9 }}
                                    onClick={toggleVoice}
                                    className="p-2 rounded-full hover:bg-white/20 transition-colors"
                                >
                                    {voiceEnabled ? (
                                        <Volume2 className="w-4 h-4 text-white" />
                                    ) : (
                                        <VolumeX className="w-4 h-4 text-white" />
                                    )}
                                </motion.button>
                                <motion.button
                                    whileTap={{ scale: 0.9 }}
                                    onClick={() => setIsOpen(false)}
                                    className="p-2 rounded-full hover:bg-white/20 transition-colors"
                                >
                                    <X className="w-4 h-4 text-white" />
                                </motion.button>
                            </div>
                        </div>

                        {/* Messages */}
                        <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-gradient-to-b from-purple-50 to-white">
                            {messages.map((msg, idx) => (
                                <motion.div
                                    key={idx}
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
                                >
                                    <div
                                        className={`max-w-[80%] rounded-2xl px-4 py-2 ${msg.role === "user"
                                            ? "bg-gradient-to-r from-purple-500 to-pink-500 text-white"
                                            : "bg-white border-2 border-purple-200 text-gray-800"
                                            }`}
                                    >
                                        {msg.role === "assistant" && (
                                            <Sparkles className="w-4 h-4 text-purple-500 inline-block mr-1" />
                                        )}
                                        <p className="text-sm">{msg.content}</p>
                                        <p
                                            className={`text-xs mt-1 ${msg.role === "user" ? "text-white/70" : "text-gray-500"
                                                }`}
                                        >
                                            {msg.timestamp.toLocaleTimeString()}
                                        </p>
                                    </div>
                                </motion.div>
                            ))}
                            {isLoading && (
                                <div className="flex justify-start">
                                    <div className="bg-white border-2 border-purple-200 rounded-2xl px-4 py-2">
                                        <Loader2 className="w-4 h-4 text-purple-500 animate-spin" />
                                    </div>
                                </div>
                            )}
                            <div ref={messagesEndRef} />
                        </div>

                        {/* Input */}
                        <div className="p-4 border-t border-purple-200 bg-white">
                            <div className="flex gap-2">
                                <input
                                    type="text"
                                    value={inputText}
                                    onChange={(e) => setInputText(e.target.value)}
                                    onKeyPress={(e) => e.key === "Enter" && handleSendMessage()}
                                    placeholder="Type or speak your message..."
                                    className="flex-1 px-4 py-3 rounded-xl border-2 border-purple-200 focus:border-purple-500 outline-none text-sm"
                                    disabled={isListening}
                                />
                                <motion.button
                                    whileTap={{ scale: 0.9 }}
                                    onClick={toggleListening}
                                    className={`p-3 rounded-xl transition-all ${isListening
                                        ? "bg-red-500 text-white"
                                        : "bg-gradient-to-r from-purple-500 to-pink-500 text-white"
                                        }`}
                                >
                                    {isListening ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
                                </motion.button>
                                <motion.button
                                    whileTap={{ scale: 0.9 }}
                                    onClick={() => handleSendMessage()}
                                    disabled={!inputText.trim() || isLoading}
                                    className="p-3 rounded-xl bg-gradient-to-r from-purple-500 to-pink-500 text-white disabled:opacity-50"
                                >
                                    <Send className="w-5 h-5" />
                                </motion.button>
                            </div>
                            <p className="text-xs text-gray-500 mt-2 text-center">
                                Try: "Open complaints" or "Show my attendance"
                            </p>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </>
    )
}
