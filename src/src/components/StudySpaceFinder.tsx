"use client"

import { useState } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { MapPin, Users, Clock, CheckCircle, XCircle, Loader2, Search, Wifi, Zap, Projector, Wind } from "lucide-react"

type SpaceStatus = "available" | "requested" | "booked"
type UserRole = "student" | "faculty" | "admin" | null

interface StudySpace {
  id: number
  name: string
  type: string
  capacity: number
  availableFrom: string
  availableUntil: string
  purpose: string
  status: SpaceStatus
  floor: string
  building: string
  amenities: { icon: any; label: string }[]
  currentOccupancy?: number
}

interface StudySpaceFinderProps {
  userRole: UserRole
}

export function StudySpaceFinder({ userRole }: StudySpaceFinderProps) {
  const [spaces, setSpaces] = useState<StudySpace[]>([
    {
      id: 1,
      name: "Library Reading Room A",
      type: "Silent Study",
      capacity: 30,
      availableFrom: "09:00 AM",
      availableUntil: "06:00 PM",
      purpose: "Individual Study",
      status: "available",
      floor: "2nd Floor",
      building: "Main Building",
      currentOccupancy: 18,
      amenities: [
        { icon: Wifi, label: "High-Speed WiFi" },
        { icon: Wind, label: "Air Conditioned" },
        { icon: Zap, label: "Power Outlets" },
      ],
    },
    {
      id: 2,
      name: "Seminar Hall B",
      type: "Conference",
      capacity: 80,
      availableFrom: "02:00 PM",
      availableUntil: "05:00 PM",
      purpose: "Presentations",
      status: "available",
      floor: "3rd Floor",
      building: "Academic Block",
      amenities: [
        { icon: Projector, label: "Projector & Screen" },
        { icon: Wifi, label: "WiFi" },
        { icon: Wind, label: "AC" },
        { icon: Zap, label: "Sound System" },
      ],
    },
    {
      id: 3,
      name: "Discussion Room 301",
      type: "Group Study",
      capacity: 8,
      availableFrom: "10:00 AM",
      availableUntil: "04:00 PM",
      purpose: "Collaborative Work",
      status: "requested",
      floor: "3rd Floor",
      building: "Main Building",
      currentOccupancy: 6,
      amenities: [
        { icon: Wifi, label: "WiFi" },
        { icon: Zap, label: "Whiteboard" },
        { icon: Wind, label: "AC" },
      ],
    },
    {
      id: 4,
      name: "Innovation Lab",
      type: "Makerspace",
      capacity: 25,
      availableFrom: "01:00 PM",
      availableUntil: "07:00 PM",
      purpose: "Project Development",
      status: "available",
      floor: "1st Floor",
      building: "Innovation Center",
      currentOccupancy: 12,
      amenities: [
        { icon: Wifi, label: "High-Speed WiFi" },
        { icon: Wind, label: "AC" },
        { icon: Zap, label: "Workstations" },
        { icon: Projector, label: "3D Printer" },
      ],
    },
    {
      id: 5,
      name: "Main Auditorium",
      type: "Event Hall",
      capacity: 300,
      availableFrom: "11:00 AM",
      availableUntil: "03:00 PM",
      purpose: "Large Events",
      status: "booked",
      floor: "Ground Floor",
      building: "Main Building",
      amenities: [
        { icon: Zap, label: "Full Sound System" },
        { icon: Projector, label: "LED Screen" },
        { icon: Wind, label: "Central AC" },
        { icon: Wifi, label: "WiFi" },
      ],
    },
    {
      id: 6,
      name: "Quiet Zone C",
      type: "Silent Study",
      capacity: 15,
      availableFrom: "08:00 AM",
      availableUntil: "08:00 PM",
      purpose: "Deep Focus Work",
      status: "available",
      floor: "2nd Floor",
      building: "Library",
      currentOccupancy: 8,
      amenities: [
        { icon: Wifi, label: "WiFi" },
        { icon: Wind, label: "AC" },
        { icon: Zap, label: "Charging Stations" },
      ],
    },
  ])

  const [filter, setFilter] = useState<"all" | SpaceStatus>("all")
  const [searchTerm, setSearchTerm] = useState("")
  const [requestingId, setRequestingId] = useState<number | null>(null)

  const handleRequestSpace = (id: number) => {
    if (requestingId) return

    setRequestingId(id)

    setTimeout(() => {
      setSpaces(
        spaces.map((space) =>
          space.id === id && space.status === "available" ? { ...space, status: "requested" as SpaceStatus } : space,
        ),
      )
      setRequestingId(null)
    }, 1200)
  }

  const filteredSpaces = spaces.filter((space) => {
    const matchesFilter = filter === "all" || space.status === filter
    const matchesSearch =
      space.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      space.type.toLowerCase().includes(searchTerm.toLowerCase()) ||
      space.building.toLowerCase().includes(searchTerm.toLowerCase())
    return matchesFilter && matchesSearch
  })

  const getStatusColor = (status: SpaceStatus) => {
    switch (status) {
      case "available":
        return "from-green-500 to-teal-600"
      case "requested":
        return "from-amber-500 to-orange-600"
      case "booked":
        return "from-red-500 to-orange-600"
    }
  }

  const getStatusIcon = (status: SpaceStatus) => {
    switch (status) {
      case "available":
        return <CheckCircle className="w-5 h-5" />
      case "requested":
        return <Loader2 className="w-5 h-5 animate-spin" />
      case "booked":
        return <XCircle className="w-5 h-5" />
    }
  }

  const filterOptions = [
    { id: "all" as const, label: "All Spaces", count: spaces.length },
    { id: "available" as const, label: "Available", count: spaces.filter((s) => s.status === "available").length },
    { id: "requested" as const, label: "Requested", count: spaces.filter((s) => s.status === "requested").length },
    { id: "booked" as const, label: "Booked", count: spaces.filter((s) => s.status === "booked").length },
  ]

  return (
    <div>
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
        <h2 className="text-4xl font-bold text-[#1a2744] mb-2">Study Space Finder</h2>
        <p className="text-[#1a2744]/70 text-lg">Discover and book available spaces across campus in real-time</p>
      </motion.div>

      {/* Search & Filter Bar */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="backdrop-blur-xl bg-gradient-to-br from-white/90 to-amber-50/80 rounded-3xl border-2 border-amber-100 shadow-2xl p-6 mb-8"
      >
        <div className="flex flex-col lg:flex-row gap-4">
          {/* Search */}
          <div className="flex-1 relative">
            <Search className="absolute left-5 top-1/2 transform -translate-y-1/2 w-5 h-5 text-[#1a2744]/40" />
            <input
              type="text"
              placeholder="Search by room name, type, or building..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-14 pr-5 py-4 rounded-2xl bg-white/90 border-2 border-amber-200 focus:outline-none focus:ring-2 focus:ring-amber-400 focus:border-transparent transition-all text-[#1a2744] font-medium"
            />
          </div>

          {/* Filter Buttons */}
          <div className="flex gap-2 flex-wrap">
            {filterOptions.map((option) => (
              <motion.button
                key={option.id}
                onClick={() => setFilter(option.id)}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className={`px-5 py-4 rounded-2xl font-semibold text-sm transition-all flex items-center gap-2 ${
                  filter === option.id
                    ? "bg-gradient-to-r from-amber-500 to-orange-500 text-white shadow-xl"
                    : "bg-white/90 text-[#1a2744] hover:bg-white border-2 border-amber-200"
                }`}
              >
                <span>{option.label}</span>
                <span
                  className={`px-2 py-0.5 rounded-lg text-xs font-bold ${
                    filter === option.id ? "bg-white/30 text-white" : "bg-amber-100 text-[#1a2744]"
                  }`}
                >
                  {option.count}
                </span>
              </motion.button>
            ))}
          </div>
        </div>
      </motion.div>

      {/* Spaces Grid */}
      <AnimatePresence mode="popLayout">
        <motion.div layout className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredSpaces.map((space, index) => {
            const occupancyPercentage = space.currentOccupancy
              ? Math.round((space.currentOccupancy / space.capacity) * 100)
              : 0

            return (
              <motion.div
                key={space.id}
                layout
                initial={{ opacity: 0, scale: 0.9, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.9, y: -20 }}
                transition={{
                  delay: index * 0.05,
                  layout: { duration: 0.3 },
                }}
                whileHover={{ y: -10, scale: 1.02 }}
                className="backdrop-blur-xl bg-gradient-to-br from-white/95 to-amber-50/90 rounded-3xl border-2 border-amber-100 shadow-2xl overflow-hidden group"
              >
                {/* Status Header with Gradient */}
                <motion.div
                  className={`bg-gradient-to-r ${getStatusColor(space.status)} p-5 relative overflow-hidden`}
                  whileHover={{ scale: 1.02 }}
                >
                  <div className="absolute inset-0 bg-black/10 group-hover:bg-black/0 transition-all" />
                  <div className="flex items-center justify-between text-white relative z-10">
                    <div className="flex items-center gap-2">
                      {getStatusIcon(space.status)}
                      <span className="font-bold text-sm uppercase tracking-wide">{space.status}</span>
                    </div>
                    <div className="text-right">
                      <span className="text-xs opacity-90">{space.building}</span>
                      <br />
                      <span className="text-xs font-bold">{space.floor}</span>
                    </div>
                  </div>
                </motion.div>

                {/* Content */}
                <div className="p-6">
                  {/* Title & Type */}
                  <h3 className="text-xl font-bold text-[#1a2744] mb-1">{space.name}</h3>
                  <p className="text-sm text-amber-600 font-semibold mb-4">{space.type}</p>

                  {/* Capacity Bar */}
                  {space.currentOccupancy !== undefined && (
                    <div className="mb-5">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-xs font-medium text-[#1a2744]/60">Occupancy</span>
                        <span className="text-xs font-bold text-[#1a2744]">
                          {space.currentOccupancy}/{space.capacity}
                        </span>
                      </div>
                      <div className="h-3 bg-amber-100 rounded-full overflow-hidden">
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: `${occupancyPercentage}%` }}
                          transition={{ delay: 0.3 + index * 0.05, duration: 0.8 }}
                          className={`h-full rounded-full ${
                            occupancyPercentage > 80
                              ? "bg-gradient-to-r from-red-500 to-orange-500"
                              : occupancyPercentage > 50
                                ? "bg-gradient-to-r from-amber-500 to-orange-500"
                                : "bg-gradient-to-r from-green-500 to-teal-500"
                          }`}
                        />
                      </div>
                    </div>
                  )}

                  {/* Details Grid */}
                  <div className="space-y-3 mb-5">
                    <div className="flex items-center gap-3 text-[#1a2744]/70">
                      <Users className="w-5 h-5 text-amber-500 flex-shrink-0" />
                      <span className="text-sm font-medium">Capacity: {space.capacity} people</span>
                    </div>
                    <div className="flex items-center gap-3 text-[#1a2744]/70">
                      <Clock className="w-5 h-5 text-orange-500 flex-shrink-0" />
                      <span className="text-sm font-medium">
                        {space.availableFrom} - {space.availableUntil}
                      </span>
                    </div>
                    <div className="flex items-center gap-3 text-[#1a2744]/70">
                      <MapPin className="w-5 h-5 text-blue-500 flex-shrink-0" />
                      <span className="text-sm font-medium">{space.purpose}</span>
                    </div>
                  </div>

                  {/* Amenities */}
                  <div className="mb-5">
                    <p className="text-xs font-bold text-[#1a2744]/60 mb-3 uppercase tracking-wide">Amenities</p>
                    <div className="flex flex-wrap gap-2">
                      {space.amenities.map((amenity, i) => {
                        const Icon = amenity.icon
                        return (
                          <motion.div
                            key={i}
                            initial={{ opacity: 0, scale: 0 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{ delay: 0.4 + i * 0.05 }}
                            whileHover={{ scale: 1.1 }}
                            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-gradient-to-r from-amber-50 to-orange-50 border border-amber-200"
                          >
                            <Icon className="w-3.5 h-3.5 text-amber-600" />
                            <span className="text-xs font-medium text-[#1a2744]">{amenity.label}</span>
                          </motion.div>
                        )
                      })}
                    </div>
                  </div>

                  {/* Action Button */}
                  <motion.button
                    onClick={() => handleRequestSpace(space.id)}
                    disabled={space.status !== "available" || requestingId === space.id}
                    whileHover={space.status === "available" && requestingId !== space.id ? { scale: 1.03 } : {}}
                    whileTap={space.status === "available" && requestingId !== space.id ? { scale: 0.97 } : {}}
                    className={`w-full py-4 rounded-2xl font-bold transition-all text-sm relative overflow-hidden ${
                      space.status === "available"
                        ? requestingId === space.id
                          ? "bg-gradient-to-r from-amber-400 to-orange-400 text-white cursor-wait"
                          : "bg-gradient-to-r from-amber-500 to-orange-500 text-white shadow-lg hover:shadow-2xl"
                        : space.status === "requested"
                          ? "bg-gradient-to-r from-orange-100 to-amber-100 text-orange-700 border-2 border-orange-300 cursor-not-allowed"
                          : "bg-gray-200 text-gray-500 cursor-not-allowed"
                    }`}
                  >
                    {requestingId === space.id ? (
                      <span className="flex items-center justify-center gap-2">
                        <Loader2 className="w-5 h-5 animate-spin" />
                        Processing...
                      </span>
                    ) : (
                      <>
                        {space.status === "available" && "→ Request This Space"}
                        {space.status === "requested" && "⏱ Request Pending"}
                        {space.status === "booked" && "✕ Currently Booked"}
                      </>
                    )}
                  </motion.button>
                </div>
              </motion.div>
            )
          })}
        </motion.div>
      </AnimatePresence>

      {/* Empty State */}
      {filteredSpaces.length === 0 && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center py-20">
          <MapPin className="w-20 h-20 text-amber-300 mx-auto mb-6" />
          <h3 className="text-2xl font-bold text-[#1a2744]/60 mb-2">No spaces found</h3>
          <p className="text-[#1a2744]/50 text-lg">Try adjusting your search or filters</p>
        </motion.div>
      )}
    </div>
  )
}
