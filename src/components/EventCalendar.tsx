"use client"

import { useState, useMemo, useEffect } from "react"
import { motion } from "framer-motion"
import { ChevronLeft, ChevronRight, Calendar as CalendarIcon, MapPin, Clock, Users, Filter, X, BookMarked } from "lucide-react"
import { useEvents } from "../hooks/useRealtimeData"
import type { Event } from "../types/firebase"

// Holiday API Interface
interface PublicHoliday {
  date: string;
  localName: string;
  name: string;
  countryCode: string;
  fixed: boolean;
  global: boolean;
  types: string[];
}

export function EventCalendar() {
  // Use real current date
  const [currentDate, setCurrentDate] = useState(new Date())
  const [selectedFilters, setSelectedFilters] = useState<("exam" | "seminar" | "workshop" | "competition" | "cultural" | "sports" | "holiday")[]>([
    "exam", "seminar", "workshop", "competition", "cultural", "sports", "holiday"
  ])
  const [selectedEvent, setSelectedEvent] = useState<Event | { name: string; date: string; type: string; venue?: string; description?: string } | null>(null)
  const [sortBy, setSortBy] = useState<"date" | "type">("date")

  // State for dynamic holidays
  const [holidays, setHolidays] = useState<PublicHoliday[]>([])
  const [holidaysLoading, setHolidaysLoading] = useState(false)

  // Fetch real-time events from Firebase
  const { data: firebaseEvents, loading: eventsLoading } = useEvents()

  // Fetch holidays from API
  // Fetch holidays from API with Fallback
  useEffect(() => {
    const fetchHolidays = async () => {
      setHolidaysLoading(true)
      try {
        const year = currentDate.getFullYear()
        const response = await fetch(`https://date.nager.at/api/v3/publicholidays/${year}/IN`)

        if (!response.ok) {
          throw new Error(`API Error: ${response.status}`)
        }

        const text = await response.text()
        if (!text) {
          throw new Error("Empty response from API")
        }

        const data: PublicHoliday[] = JSON.parse(text)
        setHolidays(data)
      } catch (error) {
        console.warn("Using fallback holidays due to API error:", error)
        // Fallback data for 2025/2026/2027
        setHolidays([
          { date: `${currentDate.getFullYear()}-01-26`, localName: "Republic Day", name: "Republic Day", countryCode: "IN", fixed: true, global: true, types: ["Public"] },
          { date: `${currentDate.getFullYear()}-03-14`, localName: "Holi", name: "Holi", countryCode: "IN", fixed: false, global: true, types: ["Public"] },
          { date: `${currentDate.getFullYear()}-08-15`, localName: "Independence Day", name: "Independence Day", countryCode: "IN", fixed: true, global: true, types: ["Public"] },
          { date: `${currentDate.getFullYear()}-10-02`, localName: "Gandhi Jayanti", name: "Gandhi Jayanti", countryCode: "IN", fixed: true, global: true, types: ["Public"] },
          { date: `${currentDate.getFullYear()}-12-25`, localName: "Christmas Day", name: "Christmas Day", countryCode: "IN", fixed: true, global: true, types: ["Public"] },
          { date: `${currentDate.getFullYear()}-11-01`, localName: "Diwali", name: "Diwali", countryCode: "IN", fixed: false, global: true, types: ["Public"] }
        ])
      } finally {
        setHolidaysLoading(false)
      }
    }

    fetchHolidays()
  }, [currentDate.getFullYear()]) // Re-fetch if year changes

  const getDaysInMonth = (date: Date) => new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate()
  const getFirstDayOfMonth = (date: Date) => new Date(date.getFullYear(), date.getMonth(), 1).getDay()

  // Combine Firebase events with fetched holidays
  const allEvents = useMemo(() => {
    const events: Array<Event | { name: string; date: string; type: string; venue?: string; description?: string }> = [
      ...firebaseEvents,
      ...holidays.map(h => ({
        name: h.name,
        date: h.date, // API returns YYYY-MM-DD
        type: "holiday" as const,
        venue: "Holiday",
        description: "Public Holiday (India)",
      }))
    ]
    return events
  }, [firebaseEvents, holidays])

  const filteredEvents = useMemo(() => {
    return allEvents.filter((event) => {
      const eventType = 'title' in event ? event.type : (event as any).type
      return selectedFilters.includes(eventType as any)
    })
  }, [allEvents, selectedFilters])

  // Helper to safely convert Firebase Timestamp or Date string/object to Date
  const toDate = (dateInfo: any): Date => {
    if (!dateInfo) return new Date();
    if (dateInfo instanceof Date) return dateInfo;
    // Check if it's a Firestore Timestamp (has toDate method)
    if (typeof dateInfo.toDate === 'function') {
      return dateInfo.toDate();
    }
    // Check if it's a string or number
    return new Date(dateInfo);
  };

  const sortedEvents = useMemo(() => {
    const sorted = [...filteredEvents]
    if (sortBy === "date") {
      sorted.sort((a, b) => {
        const dateA = 'title' in a ? toDate(a.date) : toDate((a as any).date)
        const dateB = 'title' in b ? toDate(b.date) : toDate((b as any).date)
        return dateA.getTime() - dateB.getTime()
      })
    } else {
      sorted.sort((a, b) => {
        const typeA = 'title' in a ? a.type : (a as any).type
        const typeB = 'title' in b ? b.type : (b as any).type
        return typeA.localeCompare(typeB)
      })
    }
    return sorted
  }, [filteredEvents, sortBy])

  const eventsInMonth = useMemo(() => {
    return filteredEvents.filter((event) => {
      const eventDate = 'title' in event ? toDate(event.date) : toDate((event as any).date)
      return eventDate.getMonth() === currentDate.getMonth() && eventDate.getFullYear() === currentDate.getFullYear()
    })
  }, [filteredEvents, currentDate])

  const handlePrevMonth = () => setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1))
  const handleNextMonth = () => setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1))

  const toggleFilter = (type: typeof selectedFilters[number]) => {
    setSelectedFilters((prev) => (prev.includes(type) ? prev.filter((t) => t !== type) : [...prev, type]))
  }

  const getEventColor = (type: string) => {
    switch (type) {
      case "exam":
        return "bg-red-100 border-red-500 text-red-700"
      case "seminar":
      case "workshop":
        return "bg-blue-100 border-blue-500 text-blue-700"
      case "competition":
        return "bg-purple-100 border-purple-500 text-purple-700"
      case "cultural":
        return "bg-pink-100 border-pink-500 text-pink-700"
      case "sports":
        return "bg-green-100 border-green-500 text-green-700"
      case "holiday":
        return "bg-orange-100 border-orange-500 text-orange-700"
      default:
        return "bg-gray-100 border-gray-500 text-gray-700"
    }
  }

  const getEventIcon = (type: string) => {
    switch (type) {
      case "exam":
        return <BookMarked className="w-4 h-4" />
      case "seminar":
      case "workshop":
      case "competition":
      case "cultural":
      case "sports":
        return <Users className="w-4 h-4" />
      case "holiday":
        return <CalendarIcon className="w-4 h-4" />
      default:
        return null
    }
  }

  const calendarDays = Array.from({ length: getDaysInMonth(currentDate) }, (_, i) => i + 1)
  const emptyDays = Array.from({ length: getFirstDayOfMonth(currentDate) }, (_, i) => i)

  const monthName = currentDate.toLocaleString("default", { month: "long", year: "numeric" })

  return (
    <div className="space-y-6">
      <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
        <h2 className="text-3xl font-bold text-[#1a2744] mb-2">Event Calendar 2026</h2>
        <p className="text-[#1a2744]/70">View all exams, events, and holidays</p>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Calendar Section */}
        <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} className="lg:col-span-2 space-y-6">
          {/* Filter Controls */}
          <div className="rounded-2xl bg-white p-6 shadow-lg border-2 border-amber-100">
            <div className="flex items-center gap-2 mb-4">
              <Filter className="w-5 h-5 text-amber-600" />
              <h3 className="text-lg font-bold text-[#1a2744]">Filter Events</h3>
            </div>

            <div className="flex gap-2 flex-wrap">
              {(["exam", "seminar", "workshop", "competition", "cultural", "sports", "holiday"] as const).map((type) => (
                <motion.button
                  key={type}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => toggleFilter(type)}
                  className={`px-3 py-1.5 rounded-lg font-semibold transition-all flex items-center gap-2 text-sm ${selectedFilters.includes(type)
                    ? `${getEventColor(type).split(" ")[0]} ${getEventColor(type).split(" ")[2]}`
                    : "bg-gray-100 text-gray-600 opacity-50"
                    }`}
                >
                  {getEventIcon(type)}
                  {type.charAt(0).toUpperCase() + type.slice(1)}
                </motion.button>
              ))}
            </div>

            <div className="mt-4 flex items-center gap-2">
              <span className="text-sm text-[#1a2744]/70 font-semibold">Sort by:</span>
              {(["date", "type"] as const).map((sort) => (
                <motion.button
                  key={sort}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setSortBy(sort)}
                  className={`px-3 py-1 rounded-lg text-sm font-semibold transition-all ${sortBy === sort
                    ? "bg-amber-500 text-white shadow-lg"
                    : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                    }`}
                >
                  {sort.charAt(0).toUpperCase() + sort.slice(1)}
                </motion.button>
              ))}
            </div>
          </div>

          {/* Calendar Grid */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="rounded-2xl bg-white p-6 shadow-lg border-2 border-blue-100"
          >
            {/* Month Navigation */}
            <div className="flex items-center justify-between mb-6">
              <motion.button
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
                onClick={handlePrevMonth}
                className="p-2 rounded-lg hover:bg-gray-100 transition-all"
              >
                <ChevronLeft className="w-5 h-5 text-[#1a2744]" />
              </motion.button>

              <h2 className="text-2xl font-bold text-[#1a2744]">{monthName}</h2>

              <motion.button
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
                onClick={handleNextMonth}
                className="p-2 rounded-lg hover:bg-gray-100 transition-all"
              >
                <ChevronRight className="w-5 h-5 text-[#1a2744]" />
              </motion.button>
            </div>

            {/* Day Headers */}
            <div className="grid grid-cols-7 gap-2 mb-4">
              {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((day) => (
                <div key={day} className="text-center font-bold text-[#1a2744]/70 text-sm py-2">
                  {day}
                </div>
              ))}
            </div>

            {/* Calendar Days */}
            <div className="grid grid-cols-7 gap-2">
              {emptyDays.map((_, i) => (
                <div key={`empty-${i}`} className="aspect-square" />
              ))}

              {calendarDays.map((day) => {
                const dateStr = `${currentDate.getFullYear()}-${String(currentDate.getMonth() + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`
                const dayEvents = eventsInMonth.filter((e) => {
                  const eventDate = 'title' in e ? toDate(e.date) : toDate((e as any).date)
                  return eventDate.toISOString().split('T')[0] === dateStr
                })
                const hasEvents = dayEvents.length > 0
                const isToday = dateStr === new Date().toISOString().split('T')[0]

                return (
                  <motion.div
                    key={day}
                    whileHover={{ scale: 1.05 }}
                    className={`aspect-square rounded-lg p-2 flex flex-col justify-between cursor-pointer transition-all ${isToday ? "bg-blue-100 border-2 border-blue-500 font-bold" :
                      hasEvents ? "bg-amber-100 border-2 border-amber-500" : "bg-gray-50 border-2 border-gray-200"
                      }`}
                    onClick={() => {
                      if (dayEvents.length > 0) setSelectedEvent(dayEvents[0])
                    }}
                  >
                    <span className={`text-sm font-bold ${isToday ? "text-blue-700" :
                      hasEvents ? "text-amber-700" : "text-[#1a2744]/50"
                      }`}>
                      {day}
                    </span>
                    {dayEvents.length > 0 && (
                      <div className="flex gap-1">
                        {dayEvents.slice(0, 2).map((evt, idx) => (
                          <div key={idx} className="w-2 h-2 rounded-full bg-amber-600" />
                        ))}
                        {dayEvents.length > 2 && (
                          <span className="text-xs text-amber-600">+{dayEvents.length - 2}</span>
                        )}
                      </div>
                    )}
                  </motion.div>
                )
              })}
            </div>
          </motion.div>
        </motion.div>

        {/* Events List Section */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          className="rounded-2xl bg-white p-6 shadow-lg border-2 border-purple-100 h-fit sticky top-32"
        >
          <h3 className="text-xl font-bold text-[#1a2744] mb-4">Upcoming Events</h3>

          {eventsLoading || holidaysLoading ? (
            <div className="text-center py-8">
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ repeat: Infinity, duration: 1 }}
                className="w-8 h-8 border-4 border-purple-500 border-t-transparent rounded-full mx-auto"
              />
              <p className="text-[#1a2744]/70 mt-3 text-sm">Loading...</p>
            </div>
          ) : sortedEvents.length === 0 ? (
            <p className="text-[#1a2744]/60 text-sm">No events match the selected filters</p>
          ) : (
            <motion.div className="space-y-3 max-h-[600px] overflow-y-auto">
              {sortedEvents.slice(0, 15).map((event, idx) => {
                const eventType = 'title' in event ? event.type : (event as any).type
                const eventTitle = 'title' in event ? event.title : (event as any).name
                const eventDate = 'title' in event ? toDate(event.date) : toDate((event as any).date)

                return (
                  <motion.div
                    key={idx}
                    whileHover={{ x: 4, scale: 1.02 }}
                    onClick={() => setSelectedEvent(event)}
                    className={`p-3 rounded-lg border-l-4 cursor-pointer transition-all ${getEventColor(eventType)}`}
                  >
                    <div className="flex items-start gap-2">
                      {getEventIcon(eventType)}
                      <div className="flex-1 min-w-0">
                        <p className="font-semibold text-sm line-clamp-2">{eventTitle}</p>
                        <p className="text-xs opacity-70 mt-1">
                          {eventDate.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                        </p>
                      </div>
                    </div>
                  </motion.div>
                )
              })}
            </motion.div>
          )}
        </motion.div>
      </div>

      {/* Event Details Modal*/}
      {selectedEvent && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
          onClick={() => setSelectedEvent(null)}
        >
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="bg-white rounded-2xl p-8 max-w-md w-full shadow-2xl relative"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Close Button */}
            <motion.button
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              onClick={() => setSelectedEvent(null)}
              className="absolute top-4 right-4 p-2 rounded-lg hover:bg-gray-100"
            >
              <X className="w-5 h-5 text-[#1a2744]" />
            </motion.button>

            {/* Event Details */}
            {'title' in selectedEvent ? (
              // Firebase Event
              <>
                <div className={`p-4 rounded-lg mb-4 flex items-center gap-3 ${getEventColor(selectedEvent.type)}`}>
                  {getEventIcon(selectedEvent.type)}
                  <span className="font-bold text-sm">{selectedEvent.type.toUpperCase()}</span>
                </div>

                <h3 className="text-2xl font-bold text-[#1a2744] mb-4">{selectedEvent.title}</h3>

                <div className="space-y-3 mb-6">
                  <div className="flex items-center gap-3 text-[#1a2744]/70">
                    <CalendarIcon className="w-4 h-4 flex-shrink-0" />
                    <span>{toDate(selectedEvent.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}</span>
                  </div>

                  <div className="flex items-center gap-3 text-[#1a2744]/70">
                    <Clock className="w-4 h-4 flex-shrink-0" />
                    <span>{selectedEvent.startTime} - {selectedEvent.endTime}</span>
                  </div>

                  <div className="flex items-center gap-3 text-[#1a2744]/70">
                    <MapPin className="w-4 h-4 flex-shrink-0" />
                    <span>{selectedEvent.venue}</span>
                  </div>

                  {selectedEvent.capacity && (
                    <div className="flex items-center gap-3 text-[#1a2744]/70">
                      <Users className="w-4 h-4 flex-shrink-0" />
                      <span>{selectedEvent.registered}/{selectedEvent.capacity} enrolled</span>
                    </div>
                  )}
                </div>

                {selectedEvent.description && (
                  <div className="p-4 rounded-lg bg-gray-100 mb-6">
                    <p className="text-sm text-[#1a2744]">{selectedEvent.description}</p>
                  </div>
                )}
              </>
            ) : (
              // Holiday
              <>
                <div className={`p-4 rounded-lg mb-4 flex items-center gap-3 ${getEventColor((selectedEvent as any).type)}`}>
                  {getEventIcon((selectedEvent as any).type)}
                  <span className="font-bold text-sm">HOLIDAY</span>
                </div>

                <h3 className="text-2xl font-bold text-[#1a2744] mb-4">{(selectedEvent as any).name}</h3>

                <div className="space-y-3 mb-6">
                  <div className="flex items-center gap-3 text-[#1a2744]/70">
                    <CalendarIcon className="w-4 h-4 flex-shrink-0" />
                    <span>{new Date((selectedEvent as any).date).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}</span>
                  </div>
                </div>

                <div className="p-4 rounded-lg bg-orange-50">
                  <p className="text-sm text-[#1a2744]">{(selectedEvent as any).description}</p>
                </div>
              </>
            )}
          </motion.div>
        </motion.div>
      )}
    </div>
  )
}
