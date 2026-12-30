import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { isClubClosed } from "@/lib/club-closed"
import { addMinutes, format, parseISO, startOfDay } from "date-fns"
import { chileLocalToUTC } from "@/lib/timezone"

export async function GET(req: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const { searchParams } = new URL(req.url)
  const date = searchParams.get("date")
  const duration = Number(searchParams.get("duration") || "60")
  const sportParam = searchParams.get("sport") || ""
  const sports = sportParam ? sportParam.split(",").map(s => s.trim()).filter(Boolean) : []

  if (!date) return NextResponse.json({ error: "Falta date" }, { status: 400 })

  const business = await prisma.business.findUnique({
    where: { slug, isActive: true, deletedAt: null },
    select: { id: true },
  })
  if (!business) return NextResponse.json({ error: "No encontrado" }, { status: 404 })

  const courts = await prisma.court.findMany({
    where: {
      businessId: business.id,
      isActive: true,
      ...(sports.length > 0 ? { sport: { in: sports } } : {}),
    },
    select: {
      id: true, name: true, sport: true, description: true, image: true, color: true,
      sponsorName: true, sponsorLogo: true, sponsorUrl: true,
      pricingRules: { select: { days: true, startTime: true, endTime: true, price: true, fixedSlots: true, paymentPlayers: true } },
    },
    orderBy: { sortOrder: "asc" },
  })

  const day = parseISO(date)
  const dayOfWeek = day.getDay()
  const dayStart = startOfDay(day)
  const now = new Date()

  // Compute the UTC boundaries of the operating day in Chile time so that bookings
  // whose startTime crosses midnight UTC (e.g. 20:00–22:00 Chile = 00:00–02:00 UTC+1)
  // are still captured. Default window: 00:00–23:00 Chile → converted to UTC.
  const chileOpen = new Date(dayStart); chileOpen.setHours(0, 0, 0, 0)
  const chileClose = new Date(dayStart); chileClose.setHours(23, 0, 0, 0)
  const periodStartUTC = chileLocalToUTC(chileOpen)
  const periodEndUTC = chileLocalToUTC(chileClose)

  // All bookings that overlap with this Chile operating day (overlap = startTime < periodEnd AND endTime > periodStart)
  const bookings = await prisma.courtBooking.findMany({
    where: {
      businessId: business.id,
      courtId: { in: courts.map(c => c.id) },
      startTime: { lt: periodEndUTC },
      endTime: { gt: periodStartUTC },
      status: { notIn: ["CANCELLED"] },
      deletedAt: null,
    },
    select: { courtId: true, startTime: true, endTime: true },
  })

  const closed = await isClubClosed(business.id, date)

  const result = courts.map(court => {
    const rulesForDay = court.pricingRules.filter(r => r.days.includes(dayOfWeek))

    // Parse HH:MM properly (including minutes)
    function parseTime(t: string): { h: number; m: number } {
      const [h, m] = t.split(":").map(Number)
      return { h: h || 0, m: m || 0 }
    }
    function timeToMinutes(t: string) { const { h, m } = parseTime(t); return h * 60 + m }

    let openMinutes = 8 * 60, closeMinutes = 23 * 60
    if (rulesForDay.length > 0) {
      openMinutes = Math.min(...rulesForDay.map(r => timeToMinutes(r.startTime)))
      closeMinutes = Math.max(...rulesForDay.map(r => timeToMinutes(r.endTime)))
    }

    const courtBookings = bookings.filter(b => b.courtId === court.id)
    const slots: { time: string; price: number; paymentPlayers: number; duration: number }[] = []

    // Slot times are constructed as "local clock" dates (server-UTC = wall-clock time without tz offset).
    // Bookings in DB are stored as true UTC via chileLocalToUTC. To compare correctly, convert slot
    // times to true UTC before checking overlap.
    function isBooked(start: Date, end: Date) {
      const startUTC = chileLocalToUTC(start)
      const endUTC = chileLocalToUTC(end)
      return courtBookings.some(b => startUTC < new Date(b.endTime) && endUTC > new Date(b.startTime))
    }

    // Separate rules: fixed-slot rules vs flexible rules
    const fixedRules = rulesForDay.filter(r => r.fixedSlots && r.fixedSlots.length > 0)
    const flexRules  = rulesForDay.filter(r => !r.fixedSlots || r.fixedSlots.length === 0)

    if (closed) return {
      id: court.id, name: court.name, sport: court.sport, description: court.description, image: court.image, color: court.color,
      sponsorName: court.sponsorName, sponsorLogo: court.sponsorLogo, sponsorUrl: court.sponsorUrl,
      slots,
    }

    // 1. Fixed-slot rules — only offer the configured start times if duration matches (or duration=0 = all sports)
    for (const rule of fixedRules) {
      const [h1, m1] = rule.fixedSlots[0].split(":").map(Number)
      const [h2, m2] = rule.fixedSlots[1]?.split(":").map(Number) ?? [h1 + 1, m1]
      const ruleDuration = (h2 * 60 + m2) - (h1 * 60 + m1)
      if (duration !== 0 && ruleDuration !== duration) continue

      for (const slotTime of rule.fixedSlots) {
        const [sh, sm] = slotTime.split(":").map(Number)
        const start = new Date(dayStart)
        start.setHours(sh, sm, 0, 0)
        const end = addMinutes(start, ruleDuration)
        if (chileLocalToUTC(start) <= now) continue
        if (!isBooked(start, end)) {
          slots.push({ time: slotTime, price: Number(rule.price), paymentPlayers: rule.paymentPlayers ?? 1, duration: ruleDuration })
        }
      }
    }

    // 2. Flexible rules — every 30 min within the rule's window
    if (flexRules.length > 0) {
      const flexOpen  = Math.min(...flexRules.map(r => timeToMinutes(r.startTime)))
      const flexClose = Math.max(...flexRules.map(r => timeToMinutes(r.endTime)))
      let cursor = new Date(dayStart)
      cursor.setHours(Math.floor(flexOpen / 60), flexOpen % 60, 0, 0)
      const cutoff = new Date(dayStart)
      cutoff.setHours(Math.floor(flexClose / 60), flexClose % 60, 0, 0)

      while (cursor < cutoff) {
        const slotEnd = addMinutes(cursor, duration)
        if (slotEnd > cutoff) break
        if (chileLocalToUTC(cursor) > now && !isBooked(cursor, slotEnd)) {
          // Precio proporcional, soportando cruces de tarifa (ej. 17:00–18:30)
          let totalPrice = 0
          let pc = new Date(cursor)
          const slotEndMs = slotEnd.getTime()
          while (pc.getTime() < slotEndMs) {
            const pcMins = pc.getHours() * 60 + pc.getMinutes()
            const rule = flexRules.find(r => pcMins >= timeToMinutes(r.startTime) && pcMins < timeToMinutes(r.endTime))
            if (!rule) { pc = addMinutes(pc, 1); continue }
            const ruleEndMs = new Date(pc).setHours(...(rule.endTime.split(":").map(Number) as [number, number]), 0, 0)
            const segEnd = ruleEndMs < slotEndMs ? new Date(ruleEndMs) : slotEnd
            const segHours = (segEnd.getTime() - pc.getTime()) / (1000 * 60 * 60)
            totalPrice += Number(rule.price) * segHours
            pc = segEnd
          }
          const cursorMinutes = cursor.getHours() * 60 + cursor.getMinutes()
          const baseRule = flexRules.find(r => cursorMinutes >= timeToMinutes(r.startTime) && cursorMinutes < timeToMinutes(r.endTime))
          slots.push({ time: format(cursor, "HH:mm"), price: Math.round(totalPrice), paymentPlayers: baseRule?.paymentPlayers ?? 1, duration })
        }
        cursor = addMinutes(cursor, 30)
      }
    }

    // Sort all slots by time
    slots.sort((a, b) => a.time.localeCompare(b.time))

    return {
      id: court.id, name: court.name, sport: court.sport, description: court.description, image: court.image, color: court.color,
      sponsorName: court.sponsorName, sponsorLogo: court.sponsorLogo, sponsorUrl: court.sponsorUrl,
      slots,
    }
  })

  return NextResponse.json({ courts: result })
}
