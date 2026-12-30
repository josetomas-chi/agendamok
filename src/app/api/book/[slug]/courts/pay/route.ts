import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { isClubClosed, CLOSED_DAY_ERROR } from "@/lib/club-closed"
import { businessCreatePayment } from "@/lib/flow"
import { addMinutes, parseISO } from "date-fns"
import { sendCourtBookingConfirmation } from "@/lib/email"
import { chileLocalToUTC } from "@/lib/timezone"
import { getCourtBookingPrice } from "@/lib/pricing"

type Params = { params: Promise<{ slug: string }> }

const PENDING_EXPIRY_MS = 15 * 60 * 1000

export async function POST(req: Request, { params }: Params) {
  const { slug } = await params

  const business = await prisma.business.findUnique({
    where: { slug, isActive: true, deletedAt: null },
    select: {
      id: true, name: true,
      flowApiKey: true, flowSecretKey: true, onlinePaymentsEnabled: true,
      clubSettings: { select: { bookingWindowDays: true, sportPaymentPercents: true } },
    },
  })
  if (!business) return NextResponse.json({ error: "Negocio no encontrado" }, { status: 404 })
  if (!business.onlinePaymentsEnabled || !business.flowApiKey || !business.flowSecretKey) {
    return NextResponse.json({ error: "Pagos online no habilitados" }, { status: 400 })
  }

  const body = await req.json()
  const {
    courtId, date, time, duration = 60,
    clientName, clientEmail, clientPhone, notes,
    paymentPlayers = 1,
  } = body

  if (!courtId || !date || !time || !clientName || !clientEmail) {
    return NextResponse.json({ error: "Faltan campos requeridos" }, { status: 400 })
  }

  const startTime = chileLocalToUTC(parseISO(`${date}T${time}`))
  const endTime = addMinutes(startTime, duration)

  if (startTime <= new Date()) {
    return NextResponse.json({ error: "No se puede reservar en el pasado" }, { status: 400 })
  }
  const windowDays = business.clubSettings?.bookingWindowDays ?? 30
  const maxDate = new Date()
  maxDate.setDate(maxDate.getDate() + windowDays)
  if (startTime > maxDate) {
    return NextResponse.json({ error: `Solo se puede reservar con hasta ${windowDays} días de anticipación` }, { status: 400 })
  }

  if (await isClubClosed(business.id, date)) {
    return NextResponse.json({ error: CLOSED_DAY_ERROR }, { status: 409 })
  }

  // Load court and validate it belongs to this business
  const court = await prisma.court.findFirst({
    where: { id: courtId, businessId: business.id, isActive: true },
    select: {
      name: true, sport: true, sponsorName: true, sponsorLogo: true, sponsorUrl: true,
      pricingRules: { select: { days: true, startTime: true, endTime: true, price: true, fixedSlots: true } },
    },
  })
  if (!court) return NextResponse.json({ error: "Cancha no disponible" }, { status: 404 })

  // Server-side price calculation — never trust the client's price
  const { price, error: priceError } = getCourtBookingPrice(court.pricingRules, date, time, Number(duration))
  if (priceError) return NextResponse.json({ error: priceError }, { status: 400 })

  // Find or create client (outside transaction — not part of the critical section)
  let client = await prisma.client.findFirst({
    where: { businessId: business.id, email: clientEmail, deletedAt: null },
  })
  if (!client) {
    client = await prisma.client.create({
      data: { businessId: business.id, name: clientName, email: clientEmail, phone: clientPhone || null },
    })
  }

  // Determine payment % from admin-configured sport percents (never trust client)
  const sportPercents = (business.clubSettings?.sportPaymentPercents ?? {}) as Record<string, number>
  const sportKey = court.sport ?? ""
  const pct = sportKey && sportPercents[sportKey] !== undefined
    ? Math.min(100, Math.max(1, sportPercents[sportKey]))
    : 100
  const clientAmount = Math.round(price * pct / 100)

  // Cancel stale PENDING bookings before attempting to create a new one:
  // - Any expired PENDING on this court (any client, older than 15min)
  // - Any PENDING from this client for this exact same slot (retry on same slot)
  const expiryThreshold = new Date(Date.now() - PENDING_EXPIRY_MS)
  try {
    const stalePending = await prisma.courtBooking.findMany({
      where: {
        courtId,
        status: "PENDING",
        OR: [
          { createdAt: { lt: expiryThreshold } },
          { clientId: client!.id, startTime, endTime },
        ],
      },
      select: { id: true },
    })
    if (stalePending.length > 0) {
      await prisma.courtBooking.updateMany({
        where: { id: { in: stalePending.map(b => b.id) } },
        data: { status: "CANCELLED" },
      })
      await prisma.courtBookingLog.createMany({
        data: stalePending.map(b => ({
          bookingId: b.id, fromStatus: "PENDING", toStatus: "CANCELLED",
          source: "pay_create", meta: JSON.stringify({ reason: "stale_or_retry", clientEmail }),
        })),
      })
    }
  } catch { /* non-critical */ }

  // Check availability then create PENDING booking
  let booking: { id: string } | null = null
  try {
    const conflict = await prisma.courtBooking.findFirst({
      where: {
        courtId,
        deletedAt: null,
        startTime: { lt: endTime },
        endTime: { gt: startTime },
        OR: [
          { status: { notIn: ["CANCELLED", "PENDING"] } },
          { status: "PENDING", createdAt: { gte: expiryThreshold } },
        ],
      },
    })
    if (!conflict) {
      booking = await prisma.courtBooking.create({
        data: {
          businessId: business.id,
          courtId,
          clientId: client!.id,
          startTime,
          endTime,
          price,
          notes: notes || null,
          status: "PENDING",
        },
      })
      await prisma.courtBookingLog.create({
        data: { bookingId: booking.id, fromStatus: null, toStatus: "PENDING", source: "pay_create", meta: JSON.stringify({ clientEmail, sportPaymentPct: pct, sport: court.sport }) },
      })
    }
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Error desconocido"
    return NextResponse.json({ error: `Error al crear reserva: ${msg}` }, { status: 500 })
  }

  if (!booking) return NextResponse.json({ error: "Horario no disponible" }, { status: 409 })

  const baseUrl = process.env.NEXTAUTH_URL || "https://agendamok.cl"
  const commerceOrder = `court_${booking.id}_${Date.now()}`

  try {
    const result = await businessCreatePayment(
      business.flowApiKey,
      business.flowSecretKey,
      {
        commerceOrder,
        subject: `Cancha ${court.name} — ${business.name}`,
        amount: clientAmount,
        email: clientEmail,
        urlReturn: `${baseUrl}/book/${slug}/pay-court-return/${booking.id}`,
        urlConfirmation: `${baseUrl}/api/book/${slug}/courts/pay-webhook`,
      }
    )

    // Store commerce order and Flow token for webhook reconciliation and status fallback
    await prisma.courtBooking.update({
      where: { id: booking.id },
      data: { notes: `[flow:${commerceOrder}][ftoken:${result.token}] ${notes || ""}`.trim() },
    })

    return NextResponse.json({ url: result.url, token: result.token, bookingId: booking.id })
  } catch (err) {
    // Roll back the pending booking on Flow error
    await prisma.courtBooking.update({ where: { id: booking.id }, data: { status: "CANCELLED" } })
    const message = err instanceof Error ? err.message : "Error desconocido"
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
