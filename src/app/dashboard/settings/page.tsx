"use client"

import React, { useState, useEffect, Suspense } from "react"
import { useBusiness } from "@/contexts/business-context"
import { useSearchParams } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"
import { toast } from "sonner"
import { groupHolidays, formatHolidayRange } from "@/lib/group-holidays"
import { Building2, Bell, CreditCard, Link2, Globe, Copy, Navigation, MapPin, Key, Plus, Trash2, Eye, EyeOff, Banknote, FileText, CheckCircle, CheckCircle2, AlertCircle, Loader2, Gift, CalendarX2, ImagePlus, X, Users, UserPlus, Mail, Bot } from "lucide-react"

type Business = { id: string; name: string; slug: string; category: string; sports: string[]; businessType: string; description: string | null; website: string | null; phone: string | null; address: string | null; city: string | null; latitude: number | null; longitude: number | null; timezone: string; currency: string; clinicalRecordEnabled: boolean; cancellationHoursNotice: number | null; dailySummaryEnabled: boolean; notifConfirmation: boolean; notifReminder24h: boolean; notifReminder1h: boolean; notifNewBooking: boolean; notifCancellation: boolean; googleMapsUrl: string | null; requireClientRut: boolean; metaPhoneNumberId: string | null; chatBotEnabled: boolean }
type PaymentSettings = { onlinePaymentsEnabled: boolean; hasCredentials: boolean; mpConnected: boolean; mpPublicKey?: string }
type Subscription = { plan: string; status: string; currentPeriodEnd: string | null; cancelAtPeriodEnd: boolean; flowCustomerId: string | null; trialEndsAt: string | null; isCourtesy: boolean }

function SettingsContent() {
  const [business, setBusiness] = useState<Business | null>(null)
  const [subscription, setSubscription] = useState<Subscription | null>(null)
  const [form, setForm] = useState({ name: "", slug: "", category: "", description: "", website: "", phone: "", address: "", city: "", timezone: "", currency: "", googleMapsUrl: "", metaPhoneNumberId: "" })
  const [sports, setSports] = useState<string[]>([])
  const [clinicalEnabled, setClinicalEnabled] = useState(false)
  const [cancellationHours, setCancellationHours] = useState<string>("")
  const [dailySummary, setDailySummary] = useState(false)
  const [requireClientRut, setRequireClientRut] = useState(false)
  const [chatBotEnabled, setChatBotEnabled] = useState(false)
  const [savingChatBot, setSavingChatBot] = useState(false)
  const [notifToggles, setNotifToggles] = useState({ notifConfirmation: true, notifReminder24h: true, notifReminder1h: true, notifNewBooking: true, notifCancellation: true })
  const [savingNotif, setSavingNotif] = useState(false)

  // Brand color
  const [brandColor, setBrandColor] = useState("#38bdf8")
  const [savingColor, setSavingColor] = useState(false)

  // Cover image
  const [coverImage, setCoverImage] = useState<string | null>(null)
  const [uploadingCover, setUploadingCover] = useState(false)
  const [coverPositionY, setCoverPositionY] = useState(50)

  // Google Calendar
  const [gcal, setGcal] = useState<{ connected: boolean; connectedAt: string | null }>({ connected: false, connectedAt: null })
  const [gcalLoading, setGcalLoading] = useState(false)

  // WhatsApp usage & addon
  const [waUsage, setWaUsage] = useState<{ count: number; limit: number; extra: number; month: string } | null>(null)
  const [waStatus, setWaStatus] = useState<"INACTIVE" | "ACTIVE" | "PAST_DUE" | "CANCELLED">("INACTIVE")
  const [buyingWa, setBuyingWa] = useState(false)
  const [activatingWa, setActivatingWa] = useState(false)
  const [cancellingWa, setCancellingWa] = useState(false)
  const searchParams = useSearchParams()

  useEffect(() => {
    const gcalStatus = searchParams.get("gcal")
    if (gcalStatus === "success") toast.success("Google Calendar conectado")
    if (gcalStatus === "error") toast.error("Error al conectar Google Calendar")
  }, [])
  const [activeTab, setActiveTab] = useState("business")
  const [locating, setLocating] = useState(false)
  const [saving, setSaving] = useState(false)
  const [subscribing, setSubscribing] = useState(false)

  // Payment settings (business Flow credentials)
  const [paySettings, setPaySettings] = useState<PaymentSettings>({ onlinePaymentsEnabled: false, hasCredentials: false, mpConnected: false })
  const [payForm, setPayForm] = useState({ flowApiKey: "", flowSecretKey: "" })
  const [savingPay, setSavingPay] = useState(false)
  const [showPaySecret, setShowPaySecret] = useState(false)

  // Bank / transfer details
  const [bankForm, setBankForm] = useState({ bankName: "", bankAccountHolder: "", bankAccountType: "", bankAccountNumber: "", bankRut: "", bankEmail: "" })
  const [savingBank, setSavingBank] = useState(false)

  // Bsale / Facturación
  const [bsaleKey, setBsaleKey] = useState("")
  const [bsaleAuto, setBsaleAuto] = useState(false)
  const [bsaleDocType, setBsaleDocType] = useState<"BOLETA" | "FACTURA">("BOLETA")
  const [bsaleConnected, setBsaleConnected] = useState(false)
  const [savingBsale, setSavingBsale] = useState(false)
  const [testingBsale, setTestingBsale] = useState(false)
  const [showBsaleKey, setShowBsaleKey] = useState(false)

  // Loyalty / fidelización
  const [loyaltyEnabled, setLoyaltyEnabled] = useState(true)
  const [loyaltyPoints, setLoyaltyPoints] = useState("10")
  const [loyaltyThreshold, setLoyaltyThreshold] = useState("500")
  const [segmentDiscounts, setSegmentDiscounts] = useState<Record<string, string>>({ VIP: "", INFLUENCER: "", FREQUENT: "", REGULAR: "", AT_RISK: "", NEW: "" })
  const [courtSegmentDiscounts, setCourtSegmentDiscounts] = useState<Record<string, string>>({})
  const [savingLoyalty, setSavingLoyalty] = useState(false)

  // Holidays
  type Holiday = { id: string; date: string; name: string; type: string; surchargeType: string | null; surchargeValue: number | null }
  const [holidays, setHolidays] = useState<Holiday[]>([])
  const [holidayForm, setHolidayForm] = useState({ date: "", endDate: "", name: "", type: "CLOSED", surchargeType: "PERCENT", surchargeValue: "" })
  const [savingHoliday, setSavingHoliday] = useState(false)

  // API Keys
  type ApiKey = { id: string; name: string; key: string; isActive: boolean; lastUsedAt: string | null; createdAt: string }
  const [apiKeys, setApiKeys] = useState<ApiKey[]>([])
  const [newKeyName, setNewKeyName] = useState("")
  const [creatingKey, setCreatingKey] = useState(false)
  const [visibleKeys, setVisibleKeys] = useState<Set<string>>(new Set())

  const { businessId: bid, businessType } = useBusiness()
  const isSports = businessType === "SPORTS_CLUB"

  // Handle MP OAuth redirect result
  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    const mp = params.get("mp")
    const tab = params.get("tab")
    if (mp === "success") {
      toast.success("MercadoPago conectado exitosamente")
      if (tab) setActiveTab(tab)
      window.history.replaceState({}, "", "/dashboard/settings")
    } else if (mp === "error") {
      toast.error("Error al conectar MercadoPago. Intenta de nuevo.")
      if (tab) setActiveTab(tab)
      window.history.replaceState({}, "", "/dashboard/settings")
    }
  }, [])

  useEffect(() => {
    if (!bid) return
    ;(async () => {
      const r = await fetch(`/api/businesses/${bid}`)
      const biz = await r.json()
      setBusiness(biz.business)
      setSubscription(biz.subscription || null)
      setForm({ name: biz.business.name, slug: biz.business.slug || "", category: biz.business.category || "", description: biz.business.description || "", website: biz.business.website || "", phone: biz.business.phone || "", address: biz.business.address || "", city: biz.business.city || "", timezone: biz.business.timezone, currency: biz.business.currency, googleMapsUrl: biz.business.googleMapsUrl || "", metaPhoneNumberId: biz.business.metaPhoneNumberId || "" })
      setSports(biz.business.sports || [])
      setClinicalEnabled(biz.business.clinicalRecordEnabled ?? false)
      setCancellationHours(biz.business.cancellationHoursNotice?.toString() ?? "")
      setDailySummary(biz.business.dailySummaryEnabled ?? false)
      setRequireClientRut(biz.business.requireClientRut ?? false)
      setChatBotEnabled(biz.business.chatBotEnabled ?? false)
      setNotifToggles({
        notifConfirmation: biz.business.notifConfirmation ?? true,
        notifReminder24h:  biz.business.notifReminder24h  ?? true,
        notifReminder1h:   biz.business.notifReminder1h   ?? true,
        notifNewBooking:   biz.business.notifNewBooking   ?? true,
        notifCancellation: biz.business.notifCancellation ?? true,
      })
      setBrandColor(biz.business.primaryColor || "#38bdf8")
      setCoverImage(biz.business.coverImage || null)
      setCoverPositionY(biz.business.coverImagePositionY ?? 50)
      // Load Google Calendar status
      const gcalR = await fetch("/api/integrations/google-calendar/status")
      if (gcalR.ok) setGcal(await gcalR.json())
      // Load API keys
      const kr = await fetch(`/api/businesses/${bid}/api-keys`)
      const kd = await kr.json()
      setApiKeys(kd.keys || [])
      // Load holidays
      loadHolidays(bid)
      // Load payment settings
      const pr = await fetch(`/api/businesses/${bid}/payment-settings`)
      if (pr.ok) {
        const pd = await pr.json()
        setPaySettings(pd)
      }
      // Load loyalty settings
      setLoyaltyEnabled(biz.business.loyaltyEnabled ?? true)
      setLoyaltyPoints(String(biz.business.loyaltyPesosPerPoint ?? 100))
      setLoyaltyThreshold(String(biz.business.loyaltyVipThreshold ?? 500))
      if (biz.business.segmentDiscounts) {
        const saved = biz.business.segmentDiscounts as Record<string, number>
        setSegmentDiscounts(prev => Object.fromEntries(Object.keys(prev).map(k => [k, saved[k] != null ? String(saved[k]) : ""])))
        // Load court-sport-specific discounts (keys like "INFLUENCER:padel")
        const courtKeys = Object.entries(saved).filter(([k]) => k.includes(":"))
        if (courtKeys.length > 0) {
          setCourtSegmentDiscounts(Object.fromEntries(courtKeys.map(([k, v]) => [k, v != null ? String(v) : ""])))
        }
      }
      // Load WhatsApp usage & addon status
      const waR = await fetch(`/api/businesses/${bid}/whatsapp-usage`)
      if (waR.ok) setWaUsage(await waR.json())
      setWaStatus(biz.business.waAddonStatus ?? "INACTIVE")
      setBankForm({
        bankName:          biz.business.bankName          ?? "",
        bankAccountHolder: biz.business.bankAccountHolder ?? "",
        bankAccountType:   biz.business.bankAccountType   ?? "",
        bankAccountNumber: biz.business.bankAccountNumber ?? "",
        bankRut:           biz.business.bankRut           ?? "",
        bankEmail:         biz.business.bankEmail         ?? "",
      })
      // Load Bsale settings
      const br = await fetch(`/api/businesses/${bid}/bsale-settings`)
      if (br.ok) {
        const bd = await br.json()
        setBsaleConnected(bd.hasKey)
        setBsaleAuto(bd.bsaleAutoInvoice)
        setBsaleDocType(bd.bsaleDocType ?? "BOLETA")
      }
    })()
  }, [bid])

  async function createApiKey() {
    if (!business) return
    setCreatingKey(true)
    const r = await fetch(`/api/businesses/${business.id}/api-keys`, {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: newKeyName || "Default" }),
    })
    if (r.ok) {
      const d = await r.json()
      setApiKeys(prev => [d.apiKey, ...prev])
      setVisibleKeys(prev => new Set([...prev, d.apiKey.id]))
      setNewKeyName("")
      toast.success("API key creada")
    }
    setCreatingKey(false)
  }

  async function deleteApiKey(keyId: string) {
    if (!business || !confirm("Eliminar esta API key?")) return
    await fetch(`/api/businesses/${business.id}/api-keys/${keyId}`, { method: "DELETE" })
    setApiKeys(prev => prev.filter(k => k.id !== keyId))
    toast.success("API key eliminada")
  }

  function toggleKeyVisibility(keyId: string) {
    setVisibleKeys(prev => {
      const next = new Set(prev)
      if (next.has(keyId)) next.delete(keyId); else next.add(keyId)
      return next
    })
  }

  async function loadHolidays(bid: string) {
    const r = await fetch(`/api/businesses/${bid}/club-holidays`)
    if (r.ok) { const d = await r.json(); setHolidays(d.holidays || []) }
  }

  async function handleAddHoliday() {
    if (!business || !holidayForm.date || !holidayForm.name) return
    const end = holidayForm.endDate || holidayForm.date
    if (end < holidayForm.date) { toast.error("La fecha final es anterior a la inicial"); return }
    const taken = new Set(holidays.map(h => h.date.slice(0, 10)))
    const dates: string[] = []
    for (const d = new Date(holidayForm.date); d.toISOString().slice(0, 10) <= end; d.setUTCDate(d.getUTCDate() + 1)) {
      const key = d.toISOString().slice(0, 10)
      if (!taken.has(key)) dates.push(key)
      if (dates.length > 92) { toast.error("El período máximo es de 3 meses"); return }
    }
    if (dates.length === 0) { toast.error("Esas fechas ya están cargadas"); return }
    setSavingHoliday(true)
    let saved = 0
    for (const date of dates) {
      const body: Record<string, unknown> = { date, name: holidayForm.name, type: holidayForm.type }
      if (holidayForm.type === "SURCHARGE") {
        body.surchargeType = holidayForm.surchargeType
        body.surchargeValue = Number(holidayForm.surchargeValue) || 0
      }
      const r = await fetch(`/api/businesses/${business.id}/club-holidays`, {
        method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body),
      })
      if (!r.ok) break
      saved++
    }
    if (saved === dates.length) {
      setHolidayForm({ date: "", endDate: "", name: "", type: "CLOSED", surchargeType: "PERCENT", surchargeValue: "" })
      toast.success(saved === 1 ? "Feriado agregado" : `${saved} días agregados`)
    } else toast.error(`Error al guardar: se agregaron ${saved} de ${dates.length} días`)
    await loadHolidays(business.id)
    setSavingHoliday(false)
  }

  async function handleDeleteHoliday(ids: string[]) {
    const message = ids.length === 1 ? "Eliminar este feriado?" : `¿Eliminar el período completo (${ids.length} días)?`
    if (!business || !confirm(message)) return
    const results = await Promise.all(ids.map(id => fetch(`/api/businesses/${business.id}/club-holidays/${id}`, { method: "DELETE" })))
    if (results.every(r => r.ok)) toast.success(ids.length === 1 ? "Feriado eliminado" : "Período eliminado")
    else toast.error("No se pudieron eliminar todos los días")
    await loadHolidays(business.id)
  }

  async function saveLoyalty() {
    if (!business) return
    setSavingLoyalty(true)
    const discounts: Record<string, number | null> = {}
    for (const [seg, val] of Object.entries(segmentDiscounts)) {
      discounts[seg] = val === "" ? null : Math.min(100, Math.max(0, Number(val)))
    }
    for (const [key, val] of Object.entries(courtSegmentDiscounts)) {
      discounts[key] = val === "" ? null : Math.min(100, Math.max(0, Number(val)))
    }
    await fetch(`/api/businesses/${business.id}`, {
      method: "PATCH", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        loyaltyEnabled,
        loyaltyPesosPerPoint: Math.max(1, Number(loyaltyPoints) || 100),
        loyaltyVipThreshold: Math.max(1, Number(loyaltyThreshold) || 500),
        segmentDiscounts: discounts,
      }),
    })
    toast.success("Configuración de fidelización guardada")
    setSavingLoyalty(false)
  }

  async function savePaymentSettings() {
    if (!business) return
    setSavingPay(true)
    const body: Record<string, unknown> = { onlinePaymentsEnabled: paySettings.onlinePaymentsEnabled }
    if (payForm.flowApiKey) body.flowApiKey = payForm.flowApiKey
    if (payForm.flowSecretKey) body.flowSecretKey = payForm.flowSecretKey
    const r = await fetch(`/api/businesses/${business.id}/payment-settings`, {
      method: "PATCH", headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    })
    if (r.ok) {
      const d = await r.json()
      setPaySettings(d)
      setPayForm({ flowApiKey: "", flowSecretKey: "" })
      toast.success("Configuración de cobros guardada")
    } else {
      toast.error("Error al guardar")
    }
    setSavingPay(false)
  }

  async function saveBankSettings() {
    if (!business) return
    setSavingBank(true)
    const r = await fetch(`/api/businesses/${business.id}`, {
      method: "PATCH", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        bankName:          bankForm.bankName          || null,
        bankAccountHolder: bankForm.bankAccountHolder || null,
        bankAccountType:   bankForm.bankAccountType   || null,
        bankAccountNumber: bankForm.bankAccountNumber || null,
        bankRut:           bankForm.bankRut           || null,
        bankEmail:         bankForm.bankEmail         || null,
      }),
    })
    if (r.ok) toast.success("Datos bancarios guardados")
    else toast.error("Error al guardar")
    setSavingBank(false)
  }

  async function saveBsaleSettings() {
    if (!business) return
    setSavingBsale(true)
    try {
      const r = await fetch(`/api/businesses/${business.id}/bsale-settings`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ bsaleApiKey: bsaleKey || undefined, bsaleAutoInvoice: bsaleAuto, bsaleDocType }),
      })
      if (!r.ok) throw new Error()
      setBsaleConnected(bsaleKey ? true : bsaleConnected)
      setBsaleKey("")
      toast.success("Configuración de facturación guardada")
    } catch {
      toast.error("Error al guardar configuración de Bsale")
    }
    setSavingBsale(false)
  }

  async function testBsaleConnection() {
    if (!business) return
    setTestingBsale(true)
    try {
      const r = await fetch(`/api/businesses/${business.id}/bsale-settings/test`, { method: "POST" })
      const d = await r.json()
      if (d.ok) toast.success("Conexión con Bsale exitosa ✓")
      else toast.error("No se pudo conectar con Bsale. Verifica la API Key.")
    } catch {
      toast.error("Error al probar la conexión")
    }
    setTestingBsale(false)
  }

  async function clearBsaleKey() {
    if (!business || !confirm("¿Eliminar la API Key de Bsale? Esto deshabilitará la emisión de boletas.")) return
    const r = await fetch(`/api/businesses/${business.id}/bsale-settings`, {
      method: "PATCH", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ clearKey: true }),
    })
    if (r.ok) { setBsaleConnected(false); toast.success("API Key eliminada") }
  }

  async function clearPaymentCredentials() {
    if (!business || !confirm("¿Eliminar las credenciales de Flow? Esto deshabilitará los cobros online.")) return
    const r = await fetch(`/api/businesses/${business.id}/payment-settings`, {
      method: "PATCH", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ clearCredentials: true }),
    })
    if (r.ok) {
      setPaySettings({ onlinePaymentsEnabled: false, hasCredentials: false, mpConnected: false })
      toast.success("Credenciales eliminadas")
    }
  }

  async function handleSave() {
    if (!business) return
    setSaving(true)
    const r = await fetch(`/api/businesses/${business.id}`, {
      method: "PATCH", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...form, sports }),
    })
    if (r.ok) toast.success("Cambios guardados")
    else toast.error("Error al guardar")
    setSaving(false)
  }

  async function useMyLocation() {
    if (!business) return
    setLocating(true)
    navigator.geolocation.getCurrentPosition(
      async pos => {
        const { latitude, longitude } = pos.coords
        await fetch(`/api/businesses/${business.id}`, {
          method: "PATCH", headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ latitude, longitude }),
        })
        toast.success("Ubicación guardada")
        setLocating(false)
      },
      () => { toast.error("No se pudo obtener la ubicación"); setLocating(false) }
    )
  }

  const [origin, setOrigin] = useState("")
  useEffect(() => { setOrigin(window.location.origin) }, [])
  const bookingUrl = `${origin}/book/${business?.slug}`

  async function handleSubscribe(plan: string) {
    setSubscribing(true)
    try {
      const r = await fetch("/api/flow/subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ plan }),
      })
      const d = await r.json()
      if (d.url) {
        window.location.href = d.url
      } else {
        toast.error(d.error || "Error al procesar")
        setSubscribing(false)
      }
    } catch {
      toast.error("Error de conexión")
      setSubscribing(false)
    }
  }

  async function handleCancel() {
    if (!confirm("¿Cancelar tu suscripción? El plan se mantendrá activo hasta el fin del periodo pagado.")) return
    const r = await fetch("/api/flow/cancel", { method: "POST" })
    if (r.ok) {
      toast.success("Suscripción cancelada")
      setSubscription(s => s ? { ...s, cancelAtPeriodEnd: true } : s)
    } else {
      toast.error("Error al cancelar")
    }
  }

  const PLAN_INFO: Record<string, { label: string; price: string; features: string[]; color: string; btnColor: string }> = {
    STARTER: {
      label: "Starter",
      price: "0,3 UF/mes",
      features: ["1 profesional", "Turnos ilimitados", "Booking online 24/7", "CRM de clientes", "Pagos online y POS", "Recordatorios por email"],
      color: "bg-muted/30 border-border text-foreground",
      btnColor: "bg-muted hover:bg-muted/80",
    },
    NEGOCIO: {
      label: "Negocio",
      price: "0,7 UF/mes",
      features: ["Hasta 5 profesionales", "Todo lo del plan Starter", "Encuestas de satisfacción", "Comisiones de staff", "2.000 emails marketing/mes", "Soporte por chat"],
      color: "bg-sky-500/10 border-sky-400/40 text-sky-500",
      btnColor: "bg-sky-500 hover:bg-sky-400",
    },
    PRO: {
      label: "Pro",
      price: "1,1 UF/mes",
      features: ["Profesionales ilimitados", "Todo lo del plan Negocio", "Ficha clínica", "Presupuestos y cotizaciones", "Múltiples sedes", "API access"],
      color: "bg-purple-500/10 border-purple-400/40 text-purple-600",
      btnColor: "bg-purple-600 hover:bg-purple-500",
    },
    SPORTS: {
      label: "Sports",
      price: "1,1 UF/mes",
      features: ["Canchas ilimitadas", "Reservas online 24/7", "Precios por día y horario", "Membresías de socios", "Pago con transferencia", "Torneos"],
      color: "bg-sky-500/10 border-sky-400/40 text-sky-500",
      btnColor: "bg-sky-500 hover:bg-sky-400",
    },
  }

  const currentPlan = (subscription?.plan || "STARTER") as keyof typeof PLAN_INFO
  const info = PLAN_INFO[currentPlan] ?? PLAN_INFO.STARTER

  const trialEndsAt = subscription?.trialEndsAt ? new Date(subscription.trialEndsAt) : null
  const trialDaysLeft = trialEndsAt ? Math.max(0, Math.ceil((trialEndsAt.getTime() - Date.now()) / (1000 * 60 * 60 * 24))) : null
  const trialExpired = trialDaysLeft !== null && trialDaysLeft === 0

  return (
    <div className="space-y-6">
      <div className="page-header">
        <div><h1 className="page-title">Configuracion</h1><p className="page-subtitle">Ajusta tu negocio y preferencias</p></div>
      </div>

      <div>
        <div className="flex gap-1 overflow-x-auto pb-1 scrollbar-none border-b border-white/[0.06]">
          {([
            { value: "business",      icon: Building2,  label: "Negocio" },
            { value: "booking",       icon: Globe,      label: "Reservas" },
            { value: "notifications", icon: Bell,       label: "Avisos" },
            { value: "integrations",  icon: Link2,      label: "Integraciones" },
            { value: "payments",      icon: Banknote,   label: "Cobros" },
            { value: "billing",       icon: CreditCard, label: "Plan" },
            { value: "invoicing",     icon: FileText,   label: "Facturación" },
            { value: "loyalty",       icon: Gift,       label: "Fidelización" },
            { value: "team",          icon: Users,      label: "Equipo" },
            { value: "api",           icon: Key,        label: "API" },
            { value: "holidays",      icon: CalendarX2, label: "Feriados" },
          ] as { value: string; icon: React.ElementType; label: string }[]).map(({ value, icon: Icon, label }) => (
            <button
              key={value}
              onClick={() => setActiveTab(value)}
              className={`flex items-center gap-2 px-4 py-3 text-sm font-medium whitespace-nowrap border-b-2 -mb-px transition-all ${
                activeTab === value
                  ? "border-sky-400 text-sky-400"
                  : "border-transparent text-white/40 hover:text-white/70 hover:border-white/20"
              }`}
            >
              <Icon className="w-4 h-4 flex-shrink-0" />
              {label}
            </button>
          ))}
        </div>

        {/* Business info */}
        {activeTab === "business" && <div className="pt-4">
          <Card>
            <CardHeader><CardTitle>Informacion del negocio</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="col-span-2 space-y-1.5"><Label>Nombre del negocio</Label><Input value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} /></div>
                <div className="col-span-2 space-y-1.5"><Label>Rubro / categoría</Label><Input value={form.category} onChange={e => setForm(f => ({ ...f, category: e.target.value }))} placeholder="Ej: Salud y medicina, Peluquería, etc." /></div>
                {business?.businessType === "SPORTS_CLUB" && (
                  <div className="col-span-2 space-y-2">
                    <Label>Deportes que ofrece el club</Label>
                    <div className="flex flex-wrap gap-2">
                      {["Pádel","Tenis","Fútbol","Básquetbol","Volleyball","Squash","Natación","Rugby","Multideporte","Otro"].map(s => {
                        const active = sports.includes(s)
                        return (
                          <button key={s} type="button"
                            onClick={() => setSports(prev => active ? prev.filter(x => x !== s) : [...prev, s])}
                            className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition-all ${active ? "bg-sky-500/15 border-sky-400/50 text-sky-400" : "bg-muted/40 border-border text-muted-foreground hover:border-sky-400/30"}`}>
                            {active && "✓ "}{s}
                          </button>
                        )
                      })}
                    </div>
                    <p className="text-xs text-muted-foreground">Selecciona todos los deportes disponibles en tu club.</p>
                  </div>
                )}
                <div className="col-span-2 space-y-1.5">
                  <Label>URL de reservas</Label>
                  <div className="flex items-center rounded-md border border-input overflow-hidden">
                    <span className="px-3 py-2 text-sm text-muted-foreground bg-muted/40 border-r border-input whitespace-nowrap">agendamok.cl/book/</span>
                    <Input
                      className="border-0 rounded-none focus-visible:ring-0 h-auto py-2"
                      value={form.slug}
                      onChange={e => setForm(f => ({ ...f, slug: e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, "-").replace(/^-+/, "") }))}
                      placeholder="mi-negocio"
                    />
                  </div>
                  <p className="text-xs text-muted-foreground">Solo letras minúsculas, números y guiones</p>
                </div>
                <div className="col-span-2 space-y-1.5"><Label>Descripcion</Label><Textarea value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} rows={3} placeholder="Cuenta de que trata tu negocio..." /></div>
                <div className="space-y-1.5"><Label>Sitio web</Label><Input value={form.website} onChange={e => setForm(f => ({ ...f, website: e.target.value }))} placeholder="https://..." /></div>
                <div className="space-y-1.5"><Label>Link de reseñas en Google</Label><Input value={form.googleMapsUrl} onChange={e => setForm(f => ({ ...f, googleMapsUrl: e.target.value }))} placeholder="https://g.page/r/..." /><p className="text-xs text-muted-foreground">Los clientes con 4-5 estrellas serán redirigidos aquí para dejar una reseña en Google.</p></div>
                <div className="space-y-1.5"><Label>Teléfono</Label><Input value={form.phone} onChange={e => setForm(f => ({ ...f, phone: e.target.value }))} placeholder="+56 9 1234 5678" /></div>
                <div className="space-y-1.5"><Label>Moneda</Label><Input value={form.currency} onChange={e => setForm(f => ({ ...f, currency: e.target.value }))} placeholder="CLP" /></div>
              </div>
              {/* Clinical record toggle — solo para negocios de salud, no Sports */}
              {!isSports && <div className="flex items-center justify-between rounded-xl border border-border p-4">
                <div>
                  <p className="text-sm font-medium text-foreground">Ficha clínica de pacientes</p>
                  <p className="text-xs text-muted-foreground mt-0.5">Actívala si tu negocio pertenece al área de la salud</p>
                </div>
                <button
                  onClick={async () => {
                    if (!business) return
                    const next = !clinicalEnabled
                    setClinicalEnabled(next)
                    await fetch(`/api/businesses/${business.id}`, {
                      method: "PATCH", headers: { "Content-Type": "application/json" },
                      body: JSON.stringify({ clinicalRecordEnabled: next }),
                    })
                    toast.success(next ? "Ficha clínica activada" : "Ficha clínica desactivada")
                  }}
                  className={`relative w-11 h-6 rounded-full transition-colors ${clinicalEnabled ? "bg-sky-500" : "bg-muted"}`}
                >
                  <span className={`absolute top-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform ${clinicalEnabled ? "translate-x-5" : "translate-x-0.5"}`} />
                </button>
              </div>}

              <Button onClick={handleSave} disabled={saving}>{saving ? "Guardando..." : "Guardar cambios"}</Button>

              {/* Location section */}
              <div className="border-t border-border pt-4 space-y-3">
                <div>
                  <p className="text-sm font-medium flex items-center gap-2"><MapPin className="w-4 h-4 text-primary" />Ubicación del negocio</p>
                  <p className="text-xs text-muted-foreground mt-0.5">Necesaria para aparecer en búsquedas por cercanía en <strong>agendamok.com/buscar</strong></p>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <Label>Dirección</Label>
                    <Input value={form.address} onChange={e => setForm(f => ({ ...f, address: e.target.value }))} placeholder="Av. Providencia 1234" />
                  </div>
                  <div className="space-y-1.5">
                    <Label>Ciudad</Label>
                    <Input value={form.city} onChange={e => setForm(f => ({ ...f, city: e.target.value }))} placeholder="Santiago" />
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <Button variant="outline" className="gap-2" onClick={useMyLocation} disabled={locating}>
                    <Navigation className="w-4 h-4" />
                    {locating ? "Obteniendo ubicación..." : business?.latitude ? "Actualizar coordenadas GPS" : "Fijar mi ubicación GPS"}
                  </Button>
                  {business?.latitude && (
                    <p className="text-xs text-green-400 flex items-center gap-1">
                      <MapPin className="w-3 h-3" /> Coordenadas guardadas ({business.latitude.toFixed(4)}, {business.longitude?.toFixed(4)})
                    </p>
                  )}
                </div>
                <Button variant="secondary" onClick={handleSave} disabled={saving} size="sm">Guardar dirección</Button>
              </div>
            </CardContent>
          </Card>
        </div>}

        {/* Booking page */}
        {activeTab === "booking" && <div className="pt-4 space-y-4">
          {/* Link directo */}
          <Card>
            <CardHeader>
              <CardTitle>Tu pagina de reservas</CardTitle>
              <CardDescription>Comparte este link con tus clientes o ponlo en tu bio de Instagram, WhatsApp, etc.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex gap-2">
                <Input value={bookingUrl} readOnly className="font-mono text-sm" />
                <Button variant="outline" size="icon" onClick={() => { navigator.clipboard.writeText(bookingUrl); toast.success("Link copiado") }}>
                  <Copy className="w-4 h-4" />
                </Button>
              </div>
              <Button variant="outline" className="gap-2" onClick={() => window.open(bookingUrl, "_blank")}>
                <Link2 className="w-4 h-4" />Ver mi pagina de reservas
              </Button>
            </CardContent>
          </Card>

          {/* Cover image */}
          <Card>
            <CardHeader>
              <CardTitle>Foto de portada</CardTitle>
              <CardDescription>Imagen que aparece en la parte superior de tu página de reservas. Recomendado: 1200×400 px, JPG o PNG.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {coverImage ? (
                <div className="space-y-3">
                  <div className="relative rounded-xl overflow-hidden" style={{ height: 160 }}>
                    <img
                      src={coverImage}
                      alt="Portada"
                      className="w-full h-full object-cover"
                      style={{ objectPosition: `center ${coverPositionY}%` }}
                    />
                    <button
                      onClick={async () => {
                        if (!business) return
                        setCoverImage(null)
                        await fetch(`/api/businesses/${business.id}`, {
                          method: "PATCH", headers: { "Content-Type": "application/json" },
                          body: JSON.stringify({ coverImage: null }),
                        })
                        toast.success("Foto de portada eliminada")
                      }}
                      className="absolute top-2 right-2 w-7 h-7 rounded-full bg-black/60 flex items-center justify-center hover:bg-black/80 transition-colors"
                    >
                      <X className="w-4 h-4 text-white" />
                    </button>
                  </div>
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between">
                      <Label className="text-xs">Posición vertical de la imagen</Label>
                      <span className="text-xs text-muted-foreground">{coverPositionY}%</span>
                    </div>
                    <input
                      type="range" min={0} max={100} value={coverPositionY}
                      onChange={e => setCoverPositionY(Number(e.target.value))}
                      onMouseUp={async () => {
                        if (!business) return
                        await fetch(`/api/businesses/${business.id}`, {
                          method: "PATCH", headers: { "Content-Type": "application/json" },
                          body: JSON.stringify({ coverImagePositionY: coverPositionY }),
                        })
                      }}
                      onTouchEnd={async () => {
                        if (!business) return
                        await fetch(`/api/businesses/${business.id}`, {
                          method: "PATCH", headers: { "Content-Type": "application/json" },
                          body: JSON.stringify({ coverImagePositionY: coverPositionY }),
                        })
                      }}
                      className="w-full accent-sky-400"
                    />
                    <div className="flex justify-between text-[10px] text-muted-foreground">
                      <span>Arriba</span><span>Centro</span><span>Abajo</span>
                    </div>
                  </div>
                </div>
              ) : (
                <label className="flex flex-col items-center justify-center gap-3 rounded-xl border-2 border-dashed border-border cursor-pointer hover:border-sky-400/50 hover:bg-muted/20 transition-all" style={{ height: 160 }}>
                  {uploadingCover
                    ? <><Loader2 className="w-6 h-6 animate-spin text-sky-400" /><span className="text-sm text-muted-foreground">Subiendo...</span></>
                    : <><ImagePlus className="w-8 h-8 text-muted-foreground" /><span className="text-sm text-muted-foreground">Haz clic para subir una foto</span><span className="text-xs text-muted-foreground/60">JPG, PNG o WebP · máx. 5 MB</span></>
                  }
                  <input type="file" accept="image/*" className="hidden" disabled={uploadingCover}
                    onChange={async e => {
                      const file = e.target.files?.[0]
                      if (!file || !business) return
                      setUploadingCover(true)
                      const fd = new FormData()
                      fd.append("file", file)
                      const r = await fetch("/api/upload", { method: "POST", body: fd })
                      const d = await r.json()
                      if (!r.ok) { toast.error(d.error || "Error al subir"); setUploadingCover(false); return }
                      await fetch(`/api/businesses/${business.id}`, {
                        method: "PATCH", headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({ coverImage: d.url }),
                      })
                      setCoverImage(d.url)
                      setUploadingCover(false)
                      toast.success("Foto de portada guardada")
                    }}
                  />
                </label>
              )}
            </CardContent>
          </Card>

          {/* Brand color */}
          <Card>
            <CardHeader>
              <CardTitle>Color de marca</CardTitle>
              <CardDescription>Este color se usará en los botones y elementos destacados de tu página de reservas.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center gap-4">
                <input
                  type="color"
                  value={brandColor}
                  onChange={e => setBrandColor(e.target.value)}
                  className="w-12 h-12 rounded-xl border border-border cursor-pointer bg-transparent p-0.5"
                />
                <div className="flex-1">
                  <p className="text-sm font-medium">{brandColor.toUpperCase()}</p>
                  <p className="text-xs text-muted-foreground mt-0.5">Haz clic en el círculo para cambiar el color</p>
                </div>
                <div className="w-20 h-10 rounded-xl flex items-center justify-center text-white text-xs font-semibold" style={{ background: brandColor }}>
                  Preview
                </div>
              </div>
              <Button
                onClick={async () => {
                  if (!business) return
                  setSavingColor(true)
                  await fetch(`/api/businesses/${business.id}`, {
                    method: "PATCH", headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ primaryColor: brandColor }),
                  })
                  setSavingColor(false)
                  toast.success("Color guardado")
                }}
                disabled={savingColor}
              >
                {savingColor ? "Guardando..." : "Guardar color"}
              </Button>
            </CardContent>
          </Card>

          {/* iframe embed */}
          <Card>
            <CardHeader>
              <CardTitle>Integrar en tu web (iframe)</CardTitle>
              <CardDescription>Pega este codigo en cualquier pagina de tu sitio web. Funciona en WordPress, Wix, Squarespace, etc.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="relative">
                <pre className="bg-gray-950 text-green-400 text-xs rounded-lg p-4 overflow-x-auto whitespace-pre-wrap font-mono leading-relaxed">
{`<iframe
  src="${bookingUrl}?embed=1"
  width="100%"
  height="700px"
  frameborder="0"
  style="border-radius:12px"
></iframe>`}
                </pre>
                <Button
                  size="sm" variant="secondary"
                  className="absolute top-2 right-2 h-7 text-xs gap-1"
                  onClick={() => {
                    navigator.clipboard.writeText(`<iframe\n  src="${bookingUrl}?embed=1"\n  width="100%"\n  height="700px"\n  frameborder="0"\n  style="border-radius:12px"\n></iframe>`)
                    toast.success("Codigo copiado")
                  }}
                >
                  <Copy className="w-3 h-3" />Copiar
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Widget JS */}
          <Card>
            <CardHeader>
              <CardTitle>Boton flotante para tu web</CardTitle>
              <CardDescription>Un boton "Reservar turno" que aparece en el corner de tu web y abre el formulario en un modal. Pega este codigo antes del cierre de tu tag &lt;/body&gt;.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="relative">
                <pre className="bg-gray-950 text-green-400 text-xs rounded-lg p-4 overflow-x-auto whitespace-pre-wrap font-mono leading-relaxed">
{`<script
  src="${origin}/widget.js"
  data-slug="${business?.slug}"
  data-label="Reservar hora"
  data-color="#0ea5e9"
></script>`}
                </pre>
                <Button
                  size="sm" variant="secondary"
                  className="absolute top-2 right-2 h-7 text-xs gap-1"
                  onClick={() => {
                    navigator.clipboard.writeText(`<script\n  src="${origin}/widget.js"\n  data-slug="${business?.slug}"\n  data-label="Reservar hora"\n  data-color="#0ea5e9"\n></script>`)
                    toast.success("Codigo copiado")
                  }}
                >
                  <Copy className="w-3 h-3" />Copiar
                </Button>
              </div>
              <div className="grid grid-cols-3 gap-3 text-xs text-muted-foreground">
                <div className="p-2 bg-muted/40 rounded-lg"><p className="font-medium text-foreground mb-0.5">data-label</p>Texto del boton</div>
                <div className="p-2 bg-muted/40 rounded-lg"><p className="font-medium text-foreground mb-0.5">data-color</p>Color del boton (hex)</div>
                <div className="p-2 bg-muted/40 rounded-lg"><p className="font-medium text-foreground mb-0.5">data-slug</p>ID de tu negocio</div>
              </div>
            </CardContent>
          </Card>
        </div>}

        {/* API */}
        {activeTab === "api" && <div className="pt-4 space-y-5">
          <Card>
            <CardHeader>
              <CardTitle>API Keys</CardTitle>
              <CardDescription>Usa estas keys para conectar AgendaMok con tu propia web, app o sistemas externos.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Create new key */}
              <div className="flex gap-2">
                <Input value={newKeyName} onChange={e => setNewKeyName(e.target.value)} placeholder="Nombre de la key (ej: Mi web)" />
                <Button onClick={createApiKey} disabled={creatingKey} className="gap-2 flex-shrink-0">
                  <Plus className="w-4 h-4" /> {creatingKey ? "Creando..." : "Crear key"}
                </Button>
              </div>
              {/* Keys list */}
              {apiKeys.length === 0 ? (
                <p className="text-sm text-muted-foreground py-4 text-center">No hay API keys. Crea una para empezar.</p>
              ) : (
                <div className="space-y-2">
                  {apiKeys.map(k => (
                    <div key={k.id} className="rounded-xl border border-border bg-muted/30 p-4">
                      <div className="flex items-center justify-between gap-3 mb-2">
                        <span className="font-medium text-sm">{k.name}</span>
                        <div className="flex items-center gap-2">
                          {k.lastUsedAt && <span className="text-xs text-muted-foreground">Usado hace poco</span>}
                          <button onClick={() => toggleKeyVisibility(k.id)} className="text-muted-foreground hover:text-foreground transition-colors">
                            {visibleKeys.has(k.id) ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                          </button>
                          <button onClick={() => deleteApiKey(k.id)} className="text-muted-foreground hover:text-red-400 transition-colors">
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                      <div className="flex gap-2 items-center">
                        <code className="flex-1 text-xs bg-muted rounded-lg px-3 py-2 text-green-400 font-mono truncate">
                          {visibleKeys.has(k.id) ? k.key : k.key.slice(0, 8) + "••••••••••••••••••••••••••••••••"}
                        </code>
                        <Button size="sm" variant="outline" className="h-8 px-2.5 flex-shrink-0"
                          onClick={() => { navigator.clipboard.writeText(k.key); toast.success("Key copiada") }}>
                          <Copy className="w-3.5 h-3.5" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Endpoints reference */}
          <Card>
            <CardHeader>
              <CardTitle>Endpoints disponibles</CardTitle>
              <CardDescription>Incluye el header <code className="text-sky-400">x-api-key: {"<tu key>"}</code> en cada request.</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {[
                  { method: "GET", path: "/api/v1/services", desc: "Lista de servicios activos" },
                  { method: "GET", path: "/api/v1/availability?serviceId=&date=", desc: "Slots disponibles para un servicio en una fecha" },
                  { method: "GET", path: "/api/v1/appointments?from=&to=", desc: "Turnos en un rango de fechas (max 100)" },
                  { method: "POST", path: "/api/v1/appointments", desc: "Crear un nuevo turno" },
                  { method: "GET", path: "/api/v1/clients?q=", desc: "Buscar clientes" },
                ].map(({ method, path, desc }) => (
                  <div key={path} className="flex items-start gap-3 text-sm">
                    <span className={`flex-shrink-0 text-xs font-bold px-2 py-0.5 rounded font-mono ${
                      method === "GET" ? "bg-sky-500/20 text-sky-300" : "bg-green-500/20 text-green-300"
                    }`}>{method}</span>
                    <div>
                      <code className="text-xs text-foreground/70 font-mono">{path}</code>
                      <p className="text-xs text-muted-foreground mt-0.5">{desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>}

        {/* Notifications */}
        {activeTab === "notifications" && <div className="pt-4 space-y-4">
          {/* Status */}
          <Card>
            <CardHeader><CardTitle>Notificaciones automáticas</CardTitle><CardDescription>Activa o desactiva cada tipo de mensaje</CardDescription></CardHeader>
            <CardContent className="space-y-3">
              {([
                { key: "notifConfirmation" as const, label: "Confirmación de turno",           desc: "Email al cliente cuando se confirma la reserva" },
                { key: "notifReminder24h"  as const, label: "Recordatorio 24h antes",          desc: "WhatsApp + email el día anterior al turno" },
                { key: "notifReminder1h"   as const, label: "Recordatorio 1h antes",           desc: "WhatsApp + email una hora antes del turno" },
                { key: "notifNewBooking"   as const, label: "Alerta de nueva reserva al negocio", desc: "Email al dueño cuando un cliente reserva" },
                { key: "notifCancellation" as const, label: "Alerta de cancelación al negocio",   desc: "Email al dueño cuando un cliente cancela" },
              ]).map(n => (
                <div key={n.key} className="flex items-center justify-between p-3 border rounded-lg">
                  <div>
                    <p className="font-medium text-sm">{n.label}</p>
                    <p className="text-xs text-muted-foreground">{n.desc}</p>
                  </div>
                  <button
                    onClick={() => setNotifToggles(prev => ({ ...prev, [n.key]: !prev[n.key] }))}
                    className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${notifToggles[n.key] ? "bg-sky-500" : "bg-muted"}`}
                  >
                    <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${notifToggles[n.key] ? "translate-x-6" : "translate-x-1"}`} />
                  </button>
                </div>
              ))}
            </CardContent>
          </Card>

          {/* Daily summary */}
          <Card>
            <CardHeader><CardTitle>Resumen diario</CardTitle><CardDescription>Recibe un email cada mañana con los turnos del día</CardDescription></CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between p-3 border rounded-lg">
                <div>
                  <p className="font-medium text-sm">Resumen matutino</p>
                  <p className="text-xs text-muted-foreground">Llega a las 8 AM con la agenda del día</p>
                </div>
                <button
                  onClick={() => setDailySummary(v => !v)}
                  className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${dailySummary ? "bg-sky-500" : "bg-muted"}`}
                >
                  <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${dailySummary ? "translate-x-6" : "translate-x-1"}`} />
                </button>
              </div>
            </CardContent>
          </Card>

          {/* Cancellation policy */}
          <Card>
            <CardHeader><CardTitle>Política de cancelación</CardTitle><CardDescription>Define hasta cuánto tiempo antes puede cancelar un cliente</CardDescription></CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center gap-4">
                <div className="flex-1">
                  <Label htmlFor="cancellation-hours">Horas mínimas de anticipación</Label>
                  <p className="text-xs text-muted-foreground mb-2">El link de cancelación del email se bloqueará si ya pasó este plazo</p>
                  <div className="flex items-center gap-2">
                    <Input
                      id="cancellation-hours"
                      type="number"
                      min="1"
                      max="168"
                      placeholder="Ej: 24"
                      value={cancellationHours}
                      onChange={e => setCancellationHours(e.target.value)}
                      className="w-28"
                    />
                    <span className="text-sm text-muted-foreground">horas antes</span>
                  </div>
                </div>
              </div>
              <p className="text-xs text-muted-foreground">Dejar vacío = sin límite de cancelación (el cliente puede cancelar hasta el último momento)</p>
            </CardContent>
          </Card>

          {/* Clients */}
          <Card>
            <CardHeader><CardTitle>Clientes</CardTitle><CardDescription>Reglas al crear un cliente nuevo</CardDescription></CardHeader>
            <CardContent>
              <div className="flex items-center justify-between">
                <div className="flex-1 pr-4">
                  <p className="font-medium text-sm">Exigir RUT al crear clientes</p>
                  <p className="text-xs text-muted-foreground">Evita duplicados por nombre — el RUT es único por cliente en tu negocio</p>
                </div>
                <button
                  onClick={() => setRequireClientRut(v => !v)}
                  className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${requireClientRut ? "bg-sky-500" : "bg-muted"}`}
                >
                  <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${requireClientRut ? "translate-x-6" : "translate-x-1"}`} />
                </button>
              </div>
            </CardContent>
          </Card>

          <Button
            onClick={async () => {
              if (!business) return
              setSavingNotif(true)
              try {
                await fetch(`/api/businesses/${business.id}`, {
                  method: "PATCH",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify({
                    dailySummaryEnabled: dailySummary,
                    cancellationHoursNotice: cancellationHours ? parseInt(cancellationHours) : null,
                    requireClientRut,
                    ...notifToggles,
                  }),
                })
                toast.success("Configuración guardada")
              } catch {
                toast.error("Error al guardar")
              } finally {
                setSavingNotif(false)
              }
            }}
            disabled={savingNotif}
          >
            {savingNotif ? "Guardando..." : "Guardar configuración"}
          </Button>
        </div>}

        {/* Billing */}
        {activeTab === "billing" && <div className="pt-4 space-y-4">
          {/* Current plan */}
          <Card>
            <CardHeader><CardTitle>Plan actual</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <div className={`flex items-center justify-between p-4 border rounded-xl ${subscription?.isCourtesy ? "bg-purple-500/10 border-purple-400/30 text-foreground" : info.color}`}>
                <div>
                  <div className="flex items-center gap-2">
                    <p className="font-bold text-lg">Plan {info.label}</p>
                    {subscription?.isCourtesy && (
                      <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-amber-400/20 text-amber-600 border border-amber-400/40">Cortesía</span>
                    )}
                  </div>
                  {subscription?.isCourtesy
                    ? <p className="text-sm opacity-70">Sin costo — plan autorizado por AgendaMok</p>
                    : <p className="text-sm opacity-70">{info.price} + IVA</p>
                  }
                  {!subscription?.isCourtesy && trialDaysLeft !== null && trialDaysLeft > 0 && (
                    <p className="text-xs font-medium mt-1 text-sky-500">
                      Prueba gratuita: {trialDaysLeft} días restantes
                    </p>
                  )}
                  {!subscription?.isCourtesy && trialExpired && subscription?.status !== "ACTIVE" && (
                    <p className="text-xs font-semibold text-red-500 mt-1">
                      Periodo de prueba vencido — activa tu plan para continuar
                    </p>
                  )}
                  {!subscription?.isCourtesy && subscription?.currentPeriodEnd && subscription.status === "ACTIVE" && (
                    <p className="text-xs opacity-60 mt-1">
                      {subscription.cancelAtPeriodEnd ? "Cancela el" : "Renueva el"}{" "}
                      {new Date(subscription.currentPeriodEnd).toLocaleDateString("es-CL")}
                    </p>
                  )}
                </div>
                <Badge variant="secondary">
                  {subscription?.isCourtesy ? "Cortesía activa" :
                   trialDaysLeft !== null && trialDaysLeft > 0 ? "Prueba gratuita" :
                   subscription?.status === "ACTIVE" ? "Activo" :
                   subscription?.status === "PAST_DUE" ? "Pago pendiente" :
                   subscription?.status === "CANCELED" ? "Cancelado" : "Sin suscripción"}
                </Badge>
              </div>
              {/* No mostrar opciones de pago si es cortesía */}
              {!subscription?.isCourtesy && !subscription?.flowCustomerId && (
                <Button size="sm" className="bg-sky-500 hover:bg-sky-400 text-white gap-2" onClick={() => handleSubscribe(currentPlan)}>
                  <CreditCard className="w-4 h-4" /> Registrar tarjeta de pago
                </Button>
              )}
              {!subscription?.isCourtesy && subscription?.status === "PAST_DUE" && (
                <div className="flex items-start gap-3 p-3 rounded-xl bg-red-500/10 border border-red-400/30">
                  <AlertCircle className="w-4 h-4 text-red-400 mt-0.5 flex-shrink-0" />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-red-500 font-medium">Pago rechazado</p>
                    <p className="text-xs text-muted-foreground mt-0.5">Actualiza tu tarjeta para mantener el acceso.</p>
                  </div>
                  <Button size="sm" className="bg-red-500 hover:bg-red-400 text-white shrink-0" onClick={() => handleSubscribe(currentPlan)}>
                    Actualizar tarjeta
                  </Button>
                </div>
              )}
              {!subscription?.isCourtesy && subscription?.status === "ACTIVE" && !subscription.cancelAtPeriodEnd && (
                <Button variant="outline" size="sm" className="text-red-400 hover:text-red-300 border-red-400/30" onClick={handleCancel}>
                  Cancelar suscripción
                </Button>
              )}
              {!subscription?.isCourtesy && subscription?.cancelAtPeriodEnd && (
                <p className="text-xs text-amber-500">Tu plan se cancela al fin del periodo. Hasta entonces puedes seguir usándolo.</p>
              )}
            </CardContent>
          </Card>

          {/* Plan cards — show all, highlight current, allow switching */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {(isSports
              ? [["SPORTS", PLAN_INFO.SPORTS]] as [string, typeof PLAN_INFO[string]][]
              : (Object.entries(PLAN_INFO).filter(([k]) => k !== "SPORTS") as [string, typeof PLAN_INFO[string]][])
            ).map(([key, plan]) => {
              const isCurrent = (key === currentPlan && subscription?.status === "ACTIVE") || (subscription?.isCourtesy && key === "PRO")
              return (
                <Card key={key} className={`relative border overflow-visible ${isCurrent ? "border-sky-400/50 bg-sky-500/5" : ""}`}>
                  {isCurrent && (
                    <div className="absolute -top-3 left-1/2 -translate-x-1/2 whitespace-nowrap px-3 py-0.5 bg-sky-500 rounded-full text-xs font-semibold text-white">
                      {subscription?.isCourtesy ? "Plan Pro (Cortesía)" : "Plan actual"}
                    </div>
                  )}
                  <CardContent className="p-5 space-y-3 pt-7">
                    <div>
                      <p className="font-bold text-lg">Plan {plan.label}</p>
                      <p className="text-2xl font-bold text-sky-500 mt-1">
                        {plan.price.split("/")[0]} <span className="text-sm font-normal text-muted-foreground">/mes + IVA</span>
                      </p>
                    </div>
                    <ul className="text-sm space-y-1.5 text-muted-foreground">
                      {plan.features.map(f => (
                        <li key={f} className="flex items-center gap-2">
                          <span className="text-sky-500">✓</span> {f}
                        </li>
                      ))}
                    </ul>
                    {isCurrent && (
                      <div className="text-center text-sm text-sky-400 py-2">✓ {subscription?.isCourtesy ? "Activo — sin costo" : "Plan activo"}</div>
                    )}
                    {!isCurrent && (
                      <Button
                        className={`w-full gap-2 text-white ${plan.btnColor}`}
                        onClick={() => handleSubscribe(key)}
                        disabled={subscribing}
                      >
                        <CreditCard className="w-4 h-4" />
                        {subscribing ? "Procesando..." : `Activar Plan ${plan.label}`}
                      </Button>
                    )}
                  </CardContent>
                </Card>
              )
            })}
          </div>

          <p className="text-xs text-muted-foreground">
            Pagos procesados de forma segura a través de Flow. Tu tarjeta se registra una vez y los cobros son automáticos cada mes. Puedes cancelar en cualquier momento desde esta pantalla.
          </p>
        </div>}

        {/* Cobros online tab */}
        {activeTab === "payments" && <div className="pt-4 space-y-5">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Cobros online a tus clientes</CardTitle>
              <CardDescription>
                Permite que tus clientes paguen su turno al reservar online. Necesitás una cuenta en{" "}
                <a href="https://www.flow.cl" target="_blank" rel="noopener noreferrer" className="text-sky-400 underline">Flow.cl</a>{" "}
                con las credenciales de producción de tu comercio.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-5">

              {/* Status */}
              <div className="flex items-center justify-between p-4 rounded-xl bg-muted/30 border border-border">
                <div>
                  <p className="text-sm font-medium text-foreground">Cobros online</p>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    {paySettings.hasCredentials ? "Credenciales configuradas" : "Sin credenciales — configura abajo"}
                  </p>
                </div>
                <button
                  onClick={async () => {
                    if (!business) return
                    const next = !paySettings.onlinePaymentsEnabled
                    setPaySettings(s => ({ ...s, onlinePaymentsEnabled: next }))
                    const r = await fetch(`/api/businesses/${business.id}/payment-settings`, {
                      method: "PATCH", headers: { "Content-Type": "application/json" },
                      body: JSON.stringify({ onlinePaymentsEnabled: next }),
                    })
                    if (r.ok) {
                      const d = await r.json()
                      setPaySettings(d)
                      toast.success(next ? "Cobros online activados" : "Cobros online desactivados")
                    } else {
                      setPaySettings(s => ({ ...s, onlinePaymentsEnabled: !next }))
                      toast.error("Error al guardar")
                    }
                  }}
                  className={`relative w-11 h-6 rounded-full transition-colors ${paySettings.onlinePaymentsEnabled && paySettings.hasCredentials ? "bg-sky-500" : "bg-muted"}`}
                  disabled={!paySettings.hasCredentials}
                >
                  <span className={`absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white shadow transition-transform ${paySettings.onlinePaymentsEnabled && paySettings.hasCredentials ? "translate-x-5" : "translate-x-0"}`} />
                </button>
              </div>

              {/* Credentials form */}
              <div className="space-y-3">
                <p className="text-sm font-medium text-foreground/80">Credenciales Flow de tu comercio</p>
                <div>
                  <Label className="text-muted-foreground text-xs mb-1.5 block">API Key</Label>
                  <Input
                    value={payForm.flowApiKey}
                    onChange={e => setPayForm(f => ({ ...f, flowApiKey: e.target.value }))}
                    placeholder={paySettings.hasCredentials ? "••••••••••••••••••••• (ya configurada)" : "Tu API Key de Flow"}
                    autoComplete="off"
                  />
                </div>
                <div>
                  <Label className="text-muted-foreground text-xs mb-1.5 block">Secret Key</Label>
                  <div className="relative">
                    <Input
                      type={showPaySecret ? "text" : "password"}
                      value={payForm.flowSecretKey}
                      onChange={e => setPayForm(f => ({ ...f, flowSecretKey: e.target.value }))}
                      placeholder={paySettings.hasCredentials ? "••••••••••••••••••••• (ya configurada)" : "Tu Secret Key de Flow"}
                      autoComplete="new-password"
                      className="pr-10"
                    />
                    <button type="button" onClick={() => setShowPaySecret(s => !s)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors">
                      {showPaySecret ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>
              </div>

              <div className="flex gap-2 pt-1">
                <Button onClick={savePaymentSettings} disabled={savingPay} className="flex-1">
                  {savingPay ? "Guardando..." : "Guardar configuración"}
                </Button>
                {paySettings.hasCredentials && (
                  <Button variant="outline" onClick={clearPaymentCredentials} className="text-red-400 border-red-400/20 hover:bg-red-500/10">
                    Eliminar credenciales
                  </Button>
                )}
              </div>

              <div className="bg-sky-500/5 border border-sky-400/20 rounded-xl p-4 text-xs text-muted-foreground space-y-2">
                <p className="font-medium text-sky-400 text-sm">¿Cómo activar los cobros online?</p>
                <div className="space-y-1.5">
                  <p className="font-medium text-foreground/70">Paso 1 — Crear cuenta en Flow</p>
                  <p>Ingresa a <a href="https://www.flow.cl/app/web/register.php" target="_blank" rel="noopener noreferrer" className="text-sky-400 underline">flow.cl</a> y crea una cuenta de comercio. Completa el proceso de verificación de identidad y datos bancarios para recibir pagos.</p>
                </div>
                <div className="space-y-1.5">
                  <p className="font-medium text-foreground/70">Paso 2 — Obtener credenciales de producción</p>
                  <p>En tu panel de Flow: <strong className="text-foreground/60">Configuración → Integración → Credenciales de producción</strong>. Copia el <strong className="text-foreground/60">API Key</strong> y el <strong className="text-foreground/60">Secret Key</strong> y pégalos en los campos de arriba.</p>
                </div>
                <div className="space-y-1.5">
                  <p className="font-medium text-foreground/70">Paso 3 — Configurar el webhook en Flow</p>
                  <p>En Flow: <strong className="text-foreground/60">Configuración → Integración → URL de confirmación</strong>. Ingresa esta URL para que los pagos se confirmen automáticamente:</p>
                  <code className="block mt-1 bg-muted rounded px-2 py-1.5 text-sky-400 break-all select-all">
                    {typeof window !== "undefined" ? `${window.location.origin}/api/book/TU-SLUG/payment-webhook` : "https://agendamok.cl/api/book/TU-SLUG/payment-webhook"}
                  </code>
                  <p className="text-muted-foreground/70">Reemplaza <strong className="text-foreground/50">TU-SLUG</strong> con tu identificador de negocio (el que aparece en tu link de reservas).</p>
                </div>
                <div className="space-y-1.5">
                  <p className="font-medium text-foreground/70">Paso 4 — Activar cobros</p>
                  <p>Guarda las credenciales y activa el interruptor <strong className="text-foreground/60">Cobros online</strong> al inicio de esta sección. Tus clientes verán la opción de pagar al reservar y el dinero llegará directo a tu cuenta Flow.</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Datos bancarios para transferencia */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                🏦 Datos para transferencia bancaria
              </CardTitle>
              <CardDescription>
                Cuando un cliente elige pagar por transferencia, estos datos aparecen en la pantalla de confirmación para que pueda copiarlos fácilmente.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <label className="text-sm font-medium">Nombre / Razón social</label>
                  <Input placeholder="Ej: Club de Pádel Los Pinos SpA" value={bankForm.bankAccountHolder}
                    onChange={e => setBankForm(f => ({ ...f, bankAccountHolder: e.target.value }))} />
                </div>
                <div className="space-y-1.5">
                  <label className="text-sm font-medium">RUT</label>
                  <Input placeholder="Ej: 76.123.456-7" value={bankForm.bankRut}
                    onChange={e => setBankForm(f => ({ ...f, bankRut: e.target.value }))} />
                </div>
                <div className="space-y-1.5">
                  <label className="text-sm font-medium">Banco</label>
                  <Input placeholder="Ej: Banco Santander" value={bankForm.bankName}
                    onChange={e => setBankForm(f => ({ ...f, bankName: e.target.value }))} />
                </div>
                <div className="space-y-1.5">
                  <label className="text-sm font-medium">Tipo de cuenta</label>
                  <Input placeholder="Ej: Cuenta Corriente" value={bankForm.bankAccountType}
                    onChange={e => setBankForm(f => ({ ...f, bankAccountType: e.target.value }))} />
                </div>
                <div className="space-y-1.5">
                  <label className="text-sm font-medium">N° de cuenta</label>
                  <Input placeholder="Ej: 012345678" value={bankForm.bankAccountNumber}
                    onChange={e => setBankForm(f => ({ ...f, bankAccountNumber: e.target.value }))} />
                </div>
                <div className="space-y-1.5">
                  <label className="text-sm font-medium">Email de notificación</label>
                  <Input placeholder="Ej: pagos@miclub.cl" value={bankForm.bankEmail}
                    onChange={e => setBankForm(f => ({ ...f, bankEmail: e.target.value }))} />
                </div>
              </div>
              <Button onClick={saveBankSettings} disabled={savingBank} className="w-full sm:w-auto">
                {savingBank ? "Guardando..." : "Guardar datos bancarios"}
              </Button>
            </CardContent>
          </Card>

          {/* MercadoPago */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <span className="w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0 bg-[#009EE3]">
                  <svg viewBox="0 0 24 24" className="w-4 h-4 fill-white"><path d="M12 0C5.373 0 0 5.373 0 12s5.373 12 12 12 12-5.373 12-12S18.627 0 12 0zm5.894 8.221l-1.97 9.28c-.145.658-.537.818-1.084.508l-3-2.21-1.447 1.394c-.16.16-.295.295-.605.295l.213-3.053 5.56-5.023c.242-.213-.054-.333-.373-.12L6.32 13.617l-2.96-.924c-.643-.204-.657-.643.136-.953l11.57-4.461c.537-.194 1.006.131.828.942z"/></svg>
                </span>
                MercadoPago
              </CardTitle>
              <CardDescription>
                Acepta pagos online en Chile, Argentina, México, Colombia y más países. Conecta tu cuenta con un click.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {paySettings.mpConnected ? (
                <div className="space-y-4">
                  <div className="flex items-center justify-between p-4 rounded-xl bg-emerald-500/10 border border-emerald-400/30">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-emerald-500/20 flex items-center justify-center">
                        <CheckCircle className="w-4 h-4 text-emerald-400" />
                      </div>
                      <div>
                        <p className="text-sm font-medium text-foreground">Cuenta conectada</p>
                        <p className="text-xs text-muted-foreground mt-0.5">MercadoPago activo — tus clientes pueden pagar online</p>
                      </div>
                    </div>
                    <Button
                      variant="outline"
                      size="sm"
                      className="text-red-400 border-red-400/20 hover:bg-red-500/10"
                      onClick={async () => {
                        if (!confirm("¿Desconectar MercadoPago? Los pagos online dejarán de funcionar.")) return
                        const r = await fetch(`/api/mp/disconnect?businessId=${bid}`, { method: "POST" })
                        if (r.ok) {
                          setPaySettings(s => ({ ...s, mpConnected: false }))
                          toast.success("MercadoPago desconectado")
                        }
                      }}
                    >
                      Desconectar
                    </Button>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    AgendaMok retiene un 1% de comisión por transacción procesada. El resto se deposita directamente en tu cuenta MercadoPago.
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="flex items-center justify-between p-4 rounded-xl bg-muted/30 border border-border">
                    <div>
                      <p className="text-sm font-medium text-foreground">MercadoPago no conectado</p>
                      <p className="text-xs text-muted-foreground mt-0.5">Conecta tu cuenta para aceptar pagos online</p>
                    </div>
                    <Button
                      className="bg-[#009EE3] hover:bg-[#0081bb] text-white gap-2"
                      onClick={() => window.location.href = `/api/mp/connect?businessId=${bid}`}
                    >
                      Conectar MercadoPago
                    </Button>
                  </div>
                  <div className="bg-blue-500/5 border border-blue-400/20 rounded-xl p-4 text-xs text-muted-foreground space-y-2">
                    <p className="font-medium text-blue-400 text-sm">¿Cómo funciona?</p>
                    <p>1. Haz click en <strong className="text-foreground/70">Conectar MercadoPago</strong> — serás redirigido a MP para autorizar.</p>
                    <p>2. Inicia sesión con tu cuenta de MercadoPago (o créala gratis en mercadopago.cl).</p>
                    <p>3. Autoriza a AgendaMok y listo — tus clientes podrán pagar al reservar.</p>
                    <p>4. El dinero se deposita directamente en tu cuenta MP. AgendaMok retiene un 1% por transacción.</p>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </div>}

        {/* Integrations */}
        {activeTab === "integrations" && <div className="pt-4 space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <span className="w-7 h-7 rounded-lg bg-white flex items-center justify-center flex-shrink-0">
                  <svg viewBox="0 0 24 24" className="w-4 h-4"><path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/><path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/><path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/><path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/></svg>
                </span>
                Google Calendar
              </CardTitle>
              <CardDescription>
                Sincroniza tus turnos automáticamente con Google Calendar. Cada reserva nueva crea un evento y cada cancelación lo elimina.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between p-4 rounded-xl bg-muted/30 border border-border">
                <div>
                  <p className="text-sm font-medium text-foreground">Estado de la conexión</p>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    {gcal.connected
                      ? `Conectado${gcal.connectedAt ? ` desde ${new Date(gcal.connectedAt).toLocaleDateString("es-CL")}` : ""}`
                      : "No conectado"}
                  </p>
                </div>
                <div className={`w-2.5 h-2.5 rounded-full ${gcal.connected ? "bg-emerald-400" : "bg-muted-foreground/40"}`} />
              </div>

              {gcal.connected ? (
                <div className="space-y-3">
                  <div className="bg-emerald-500/5 border border-emerald-500/20 rounded-xl p-4 text-xs text-muted-foreground space-y-1">
                    <p className="font-medium text-emerald-400">✓ Sincronización activa</p>
                    <p>Los nuevos turnos se agregan automáticamente a tu Google Calendar principal.</p>
                    <p>Las cancelaciones eliminan el evento correspondiente.</p>
                  </div>
                  <Button
                    variant="outline"
                    className="text-red-400 border-red-400/20 hover:bg-red-500/10"
                    disabled={gcalLoading}
                    onClick={async () => {
                      setGcalLoading(true)
                      await fetch("/api/integrations/google-calendar/status", { method: "DELETE" })
                      setGcal({ connected: false, connectedAt: null })
                      setGcalLoading(false)
                      toast.success("Google Calendar desconectado")
                    }}
                  >
                    {gcalLoading ? "Desconectando..." : "Desconectar Google Calendar"}
                  </Button>
                </div>
              ) : (
                <div className="space-y-3">
                  <div className="bg-sky-500/5 border border-sky-400/20 rounded-xl p-4 text-xs text-muted-foreground space-y-1">
                    <p className="font-medium text-sky-400">¿Cómo funciona?</p>
                    <p>1. Haz clic en &quot;Conectar&quot; y autoriza el acceso a tu Google Calendar</p>
                    <p>2. Los turnos se sincronizarán automáticamente desde ese momento</p>
                    <p>3. Puedes desconectar en cualquier momento sin perder datos</p>
                  </div>
                  <Button
                    onClick={() => { window.location.href = "/api/integrations/google-calendar/authorize" }}
                    disabled={gcalLoading}
                    className="bg-white text-gray-800 hover:bg-gray-100 gap-2"
                  >
                    <svg viewBox="0 0 24 24" className="w-4 h-4 flex-shrink-0"><path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/><path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/><path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/><path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/></svg>
                    Conectar con Google Calendar
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>


          {/* Asistente IA del widget de reservas */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0 bg-sky-500">
                    <Bot className="w-4 h-4 text-white" />
                  </span>
                  Asistente IA en página de reservas
                </div>
                <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${chatBotEnabled ? "bg-emerald-500/10 text-emerald-400" : "bg-muted/40 text-muted-foreground"}`}>
                  {chatBotEnabled ? "Activo" : "Inactivo"}
                </span>
              </CardTitle>
              <CardDescription>
                Chat con IA que aparece en tu página pública de reservas y ayuda a los clientes a agendar. Incluido según el plan contratado.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between rounded-xl border border-border bg-muted/30 p-4">
                <div>
                  <p className="text-sm font-medium">{chatBotEnabled ? "El asistente está activo" : "El asistente está desactivado"}</p>
                  <p className="text-xs text-muted-foreground mt-0.5">{chatBotEnabled ? "Los clientes ven el chat al entrar a tu página de reservas." : "El botón de chat no aparece en la página de reservas."}</p>
                </div>
                <Button
                  size="sm"
                  variant={chatBotEnabled ? "destructive" : "default"}
                  disabled={savingChatBot}
                  onClick={async () => {
                    if (!business) return
                    setSavingChatBot(true)
                    const newVal = !chatBotEnabled
                    const r = await fetch(`/api/businesses/${business.id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ chatBotEnabled: newVal }) })
                    if (r.ok) { setChatBotEnabled(newVal); toast.success(newVal ? "Asistente IA activado" : "Asistente IA desactivado") }
                    else toast.error("Error al guardar")
                    setSavingChatBot(false)
                  }}
                >
                  {savingChatBot && <Loader2 className="w-3 h-3 animate-spin mr-1" />}
                  {chatBotEnabled ? "Desactivar" : "Activar"}
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* WhatsApp Bot */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0" style={{ background: "#25D366" }}>
                    <svg viewBox="0 0 24 24" className="w-4 h-4 fill-white"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347z"/><path d="M12 0C5.373 0 0 5.373 0 12c0 2.125.557 4.118 1.528 5.845L.057 23.514a.5.5 0 0 0 .614.614l5.718-1.47A11.95 11.95 0 0 0 12 24c6.627 0 12-5.373 12-12S18.627 0 12 0zm0 22c-1.853 0-3.587-.5-5.08-1.37l-.364-.214-3.754.965.99-3.668-.233-.375A9.953 9.953 0 0 1 2 12C2 6.477 6.477 2 12 2s10 4.477 10 10-4.477 10-10 10z"/></svg>
                  </span>
                  WhatsApp Bot IA
                </div>
                <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${
                  waStatus === "ACTIVE" ? "bg-emerald-500/10 text-emerald-400" :
                  waStatus === "PAST_DUE" ? "bg-amber-500/10 text-amber-400" :
                  "bg-muted/40 text-muted-foreground"
                }`}>
                  {waStatus === "ACTIVE" ? "Activo" : waStatus === "PAST_DUE" ? "Pago fallido" : "Inactivo"}
                </span>
              </CardTitle>
              <CardDescription>
                Add-on — Asistente IA que atiende consultas y toma reservas 24/7 por WhatsApp. <strong className="text-foreground/60">0,2 UF + IVA/mes · 100 conversaciones incluidas.</strong>
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {waStatus === "INACTIVE" || waStatus === "CANCELLED" ? (
                /* ── Not active: show features + activate button ── */
                <>
                  <ul className="space-y-2">
                    {["Atiende consultas sin intervención humana", "Agenda turnos directo desde WhatsApp", "100 conversaciones/mes incluidas", "Bloques adicionales de 50 convs disponibles"].map(f => (
                      <li key={f} className="flex items-center gap-2 text-sm text-muted-foreground">
                        <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                        {f}
                      </li>
                    ))}
                  </ul>
                  <Button
                    className="w-full gap-2 font-semibold text-white"
                    style={{ background: "#25D366" }}
                    disabled={activatingWa}
                    onClick={async () => {
                      if (!business) return
                      setActivatingWa(true)
                      const r = await fetch(`/api/businesses/${business.id}/whatsapp-addon`, { method: "POST" })
                      const d = await r.json()
                      if (d.ok) { setWaStatus("ACTIVE"); toast.success("Bot IA WhatsApp activado") }
                      else toast.error(d.error || "Error al activar")
                      setActivatingWa(false)
                    }}
                  >
                    {activatingWa && <Loader2 className="w-4 h-4 animate-spin" />}
                    Activar Bot IA — 0,2 UF + IVA/mes
                  </Button>
                </>
              ) : (
                /* ── Active or past_due: show usage + topup + cancel ── */
                <>
                  {waStatus === "PAST_DUE" && (
                    <div className="flex items-center gap-2 p-3 rounded-xl border border-amber-500/20 bg-amber-500/5 text-xs text-amber-400">
                      <AlertCircle className="w-4 h-4 flex-shrink-0" />
                      Pago fallido — el bot está pausado. Actualiza tu tarjeta en Flow para reactivarlo.
                    </div>
                  )}
                  {waUsage ? (
                    <div className="space-y-2">
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-muted-foreground">Conversaciones este mes</span>
                        <span className={`font-semibold tabular-nums ${waUsage.count >= waUsage.limit ? "text-red-400" : waUsage.count >= waUsage.limit * 0.8 ? "text-amber-400" : "text-foreground"}`}>
                          {waUsage.count} / {waUsage.limit}
                        </span>
                      </div>
                      <div className="w-full h-2 rounded-full bg-muted/40 overflow-hidden">
                        <div className="h-full rounded-full transition-all" style={{
                          width: `${Math.min((waUsage.count / waUsage.limit) * 100, 100)}%`,
                          background: waUsage.count >= waUsage.limit ? "#f87171" : waUsage.count >= waUsage.limit * 0.8 ? "#fbbf24" : "#25D366",
                        }} />
                      </div>
                      <p className="text-xs text-muted-foreground">
                        {waUsage.count >= waUsage.limit
                          ? "Límite alcanzado — compra un bloque adicional para reactivar el bot."
                          : `${waUsage.limit - waUsage.count} conversaciones disponibles en ${waUsage.month}`}
                      </p>
                    </div>
                  ) : (
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <Loader2 className="w-4 h-4 animate-spin" /> Cargando uso...
                    </div>
                  )}
                  <Button
                    className="w-full gap-2 font-semibold text-white"
                    style={{ background: "#25D366" }}
                    disabled={buyingWa}
                    onClick={async () => {
                      setBuyingWa(true)
                      const r = await fetch("/api/flow/whatsapp-topup", { method: "POST" })
                      const d = await r.json()
                      if (d.url) window.location.href = d.url
                      else { toast.error(d.error || "Error al crear pago"); setBuyingWa(false) }
                    }}
                  >
                    {buyingWa && <Loader2 className="w-4 h-4 animate-spin" />}
                    Comprar 50 conversaciones — 0,1 UF + IVA
                  </Button>
                  <Button
                    variant="outline"
                    className="w-full text-red-400 border-red-400/20 hover:bg-red-500/10 text-xs"
                    disabled={cancellingWa}
                    onClick={async () => {
                      if (!business) return
                      if (!confirm("¿Cancelar el Bot IA WhatsApp? El bot se desactivará de inmediato.")) return
                      setCancellingWa(true)
                      const r = await fetch(`/api/businesses/${business.id}/whatsapp-addon`, { method: "DELETE" })
                      const d = await r.json()
                      if (d.ok) { setWaStatus("CANCELLED"); toast.success("Bot cancelado") }
                      else toast.error(d.error || "Error al cancelar")
                      setCancellingWa(false)
                    }}
                  >
                    {cancellingWa && <Loader2 className="w-4 h-4 animate-spin" />}
                    Cancelar add-on WhatsApp
                  </Button>
                </>
              )}
            </CardContent>
          </Card>
        </div>}

        {/* ── Facturación ── */}
        {activeTab === "invoicing" && <div className="pt-4 space-y-5">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="w-4 h-4 text-sky-400" />
                Integración con Bsale
              </CardTitle>
              <CardDescription>
                Conecta la cuenta Bsale de tu negocio para emitir boletas y facturas electrónicas ante el SII directamente desde AgendaMok.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-5">

              {/* Estado de conexión */}
              <div className={`flex items-center gap-3 p-3 rounded-xl border ${bsaleConnected ? "border-emerald-500/20 bg-emerald-500/5" : "border-border bg-muted/20"}`}>
                {bsaleConnected
                  ? <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                  : <AlertCircle className="w-4 h-4 text-muted-foreground flex-shrink-0" />}
                <div>
                  <p className={`text-sm font-medium ${bsaleConnected ? "text-emerald-400" : "text-muted-foreground"}`}>
                    {bsaleConnected ? "Bsale conectado" : "Bsale no configurado"}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {bsaleConnected ? "Tu negocio puede emitir documentos tributarios electrónicos." : "Ingresa tu API Key de Bsale para activar la emisión de boletas."}
                  </p>
                </div>
                {bsaleConnected && (
                  <div className="ml-auto flex gap-2">
                    <button onClick={testBsaleConnection} disabled={testingBsale}
                      className="text-xs text-sky-400 hover:text-sky-300 transition-colors disabled:opacity-40">
                      {testingBsale ? <Loader2 className="w-3 h-3 animate-spin" /> : "Probar conexión"}
                    </button>
                    <button onClick={clearBsaleKey} className="text-xs text-red-400/60 hover:text-red-400 transition-colors ml-2">
                      Eliminar
                    </button>
                  </div>
                )}
              </div>

              {/* API Key */}
              <div className="space-y-1.5">
                <Label className="text-muted-foreground text-xs">
                  {bsaleConnected ? "Nueva API Key (deja vacío para mantener la actual)" : "API Key de Bsale *"}
                </Label>
                <div className="relative">
                  <Input
                    type={showBsaleKey ? "text" : "password"}
                    value={bsaleKey}
                    onChange={e => setBsaleKey(e.target.value)}
                    placeholder={bsaleConnected ? "••••••••••••••••" : "Ingresa tu API Key de Bsale"}
                    autoComplete="new-password"
                    className="pr-10"
                  />
                  <button type="button" onClick={() => setShowBsaleKey(v => !v)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground">
                    {showBsaleKey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                <p className="text-xs text-muted-foreground">La API Key la encuentras en tu cuenta Bsale → Configuración → API.</p>
              </div>

              {/* Tipo de documento */}
              <div className="space-y-1.5">
                <Label className="text-muted-foreground text-xs">Tipo de documento por defecto</Label>
                <div className="flex gap-3">
                  {(["BOLETA", "FACTURA"] as const).map(type => (
                    <button key={type} onClick={() => setBsaleDocType(type)}
                      className={`flex-1 py-2 rounded-xl border text-sm font-medium transition-colors ${
                        bsaleDocType === type
                          ? "border-sky-400/50 bg-sky-400/10 text-sky-400"
                          : "border-border text-muted-foreground hover:text-foreground"
                      }`}>
                      {type === "BOLETA" ? "Boleta electrónica" : "Factura electrónica"}
                    </button>
                  ))}
                </div>
              </div>

              {/* Emisión automática */}
              <div className="flex items-center justify-between p-4 rounded-xl bg-muted/30 border border-border">
                <div>
                  <p className="text-sm font-medium text-foreground">Emitir automáticamente al pagar con Flow</p>
                  <p className="text-xs text-muted-foreground mt-0.5">Cuando un cliente pague online, la boleta se genera y envía sola por email.</p>
                </div>
                <button
                  onClick={() => setBsaleAuto(v => !v)}
                  className={`relative w-10 h-6 rounded-full transition-colors ${bsaleAuto ? "bg-sky-500" : "bg-muted"}`}>
                  <span className={`absolute top-1 w-4 h-4 bg-white rounded-full shadow transition-all ${bsaleAuto ? "left-5" : "left-1"}`} />
                </button>
              </div>

              <button onClick={saveBsaleSettings} disabled={savingBsale}
                className="w-full py-2.5 rounded-xl bg-sky-500 hover:bg-sky-400 transition-colors font-semibold text-sm disabled:opacity-40 flex items-center justify-center gap-2">
                {savingBsale && <Loader2 className="w-4 h-4 animate-spin" />}
                Guardar configuración
              </button>
            </CardContent>
          </Card>

          {/* Info DTE */}
          <Card>
            <CardContent className="pt-5 space-y-3">
              <p className="text-sm font-medium text-foreground">¿Cómo funciona?</p>
              <ol className="space-y-2 text-sm text-muted-foreground">
                <li className="flex gap-2"><span className="text-sky-400 font-bold">1.</span>Crea o ingresa a tu cuenta en <span className="text-sky-400">bsale.cl</span> con el RUT de tu negocio.</li>
                <li className="flex gap-2"><span className="text-sky-400 font-bold">2.</span>Ve a Configuración → API y copia tu API Key.</li>
                <li className="flex gap-2"><span className="text-sky-400 font-bold">3.</span>Pégala aquí y guarda. AgendaMok emitirá en nombre de tu negocio.</li>
                <li className="flex gap-2"><span className="text-sky-400 font-bold">4.</span>Cada boleta queda registrada ante el SII con tu RUT y razón social.</li>
              </ol>
            </CardContent>
          </Card>
        </div>}

        {/* Fidelización */}
        {activeTab === "loyalty" && <div className="pt-4 space-y-4">
          {/* Toggle principal */}
          <Card>
            <CardContent className="pt-5 pb-4">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <p className="text-sm font-semibold">Programa de fidelización</p>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    {loyaltyEnabled
                      ? "Activo — los clientes acumulan puntos y ven sus beneficios en su perfil"
                      : "Inactivo — no se acumulan puntos ni se muestran beneficios a los clientes"}
                  </p>
                </div>
                <button
                  onClick={async () => {
                    if (!business) return
                    const next = !loyaltyEnabled
                    setLoyaltyEnabled(next)
                    await fetch(`/api/businesses/${business.id}`, {
                      method: "PATCH", headers: { "Content-Type": "application/json" },
                      body: JSON.stringify({ loyaltyEnabled: next }),
                    })
                    toast.success(next ? "Fidelización activada" : "Fidelización desactivada")
                  }}
                  className={`relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ${loyaltyEnabled ? "bg-sky-500" : "bg-muted-foreground/30"}`}
                >
                  <span className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-lg ring-0 transition duration-200 ${loyaltyEnabled ? "translate-x-5" : "translate-x-0"}`} />
                </button>
              </div>
            </CardContent>
          </Card>

          {loyaltyEnabled && <>
          {/* Puntos de fidelización */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base flex items-center gap-2"><Gift className="w-4 h-4 text-yellow-400" />Puntos de fidelización</CardTitle>
              <CardDescription>Los clientes acumulan puntos según lo que gastan. La recepcionista ingresa el monto cobrado y el sistema calcula los puntos automáticamente.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label className="text-sm">Pesos por punto</Label>
                  <Input
                    type="number"
                    value={loyaltyPoints}
                    onFocus={e => e.target.select()}
                    onChange={e => setLoyaltyPoints(e.target.value)}
                    className="[appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
                    placeholder="100"
                  />
                  <p className="text-xs text-muted-foreground">Ej: 100 → el cliente gana 1 punto por cada $100 pagados</p>
                </div>
                <div className="space-y-1.5">
                  <Label className="text-sm">Puntos para alcanzar VIP automático</Label>
                  <Input
                    type="number"
                    value={loyaltyThreshold}
                    onFocus={e => e.target.select()}
                    onChange={e => setLoyaltyThreshold(e.target.value)}
                    className="[appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
                    placeholder="500"
                  />
                  <p className="text-xs text-muted-foreground">Al alcanzar este número se asigna VIP</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Descuentos por segmento */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Descuentos por segmento</CardTitle>
              <CardDescription>Define el % de descuento automático para cada tipo de cliente. Deja en blanco para no aplicar descuento. Pon 100 para que sea gratis.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {[
                { key: "VIP", label: "VIP", color: "text-purple-400" },
                { key: "INFLUENCER", label: "Influencer", color: "text-pink-400" },
                { key: "FREQUENT", label: "Frecuente", color: "text-green-500" },
                { key: "REGULAR", label: "Regular", color: "text-foreground/60" },
                { key: "NEW", label: "Nuevo", color: "text-sky-400" },
                { key: "AT_RISK", label: "En riesgo", color: "text-orange-400" },
              ].map(({ key, label, color }) => (
                <div key={key} className="flex items-center gap-4">
                  <span className={`w-28 text-sm font-medium ${color}`}>{label}</span>
                  <div className="flex items-center gap-2 flex-1">
                    <Input
                      type="number"
                      value={segmentDiscounts[key] ?? ""}
                      onFocus={e => e.target.select()}
                      onChange={e => setSegmentDiscounts(prev => ({ ...prev, [key]: e.target.value }))}
                      placeholder="Sin descuento"
                      min={0} max={100}
                      className="max-w-[140px] [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
                    />
                    <span className="text-sm text-muted-foreground">%</span>
                    {segmentDiscounts[key] === "100" && <span className="text-xs text-green-400 font-medium">Gratis</span>}
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>

          {/* Descuentos por deporte (canchas) */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Descuentos por deporte (canchas)</CardTitle>
              <CardDescription>Configura el % de descuento por segmento para cada deporte. Sobrescribe el descuento general para reservas de cancha. Ej: Influencer en pádel → 25% (1/4 de cancha gratis).</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {sports.length === 0 && <p className="text-sm text-muted-foreground">No tienes deportes configurados en tus canchas.</p>}
              {sports.map(sport => {
                const sportLabel = sport.charAt(0).toUpperCase() + sport.slice(1)
                const relevantSegments = [
                  { key: "INFLUENCER", label: "Influencer", color: "text-pink-400" },
                  { key: "VIP", label: "VIP", color: "text-purple-400" },
                  { key: "FREQUENT", label: "Frecuente", color: "text-green-500" },
                ]
                const hasAnyValue = relevantSegments.some(s => courtSegmentDiscounts[`${s.key}:${sport}`])
                return (
                  <div key={sport}>
                    <p className="text-sm font-semibold mb-2">{sportLabel}</p>
                    <div className="space-y-2 pl-2">
                      {relevantSegments.map(({ key, label, color }) => {
                        const ck = `${key}:${sport}`
                        return (
                          <div key={ck} className="flex items-center gap-4">
                            <span className={`w-28 text-sm font-medium ${color}`}>{label}</span>
                            <div className="flex items-center gap-2 flex-1">
                              <Input
                                type="number"
                                value={courtSegmentDiscounts[ck] ?? ""}
                                onFocus={e => e.target.select()}
                                onChange={e => setCourtSegmentDiscounts(prev => ({ ...prev, [ck]: e.target.value }))}
                                placeholder={segmentDiscounts[key] ? `${segmentDiscounts[key]}% (general)` : "Sin descuento"}
                                min={0} max={100}
                                className="max-w-[140px] [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
                              />
                              <span className="text-sm text-muted-foreground">%</span>
                              {courtSegmentDiscounts[ck] === "100" && <span className="text-xs text-green-400 font-medium">Gratis</span>}
                            </div>
                          </div>
                        )
                      })}
                    </div>
                  </div>
                )
              })}
            </CardContent>
          </Card>

          <button
            onClick={saveLoyalty}
            disabled={savingLoyalty}
            className="w-full py-2.5 rounded-xl bg-sky-500 hover:bg-sky-400 transition-colors font-semibold text-sm disabled:opacity-40 flex items-center justify-center gap-2"
          >
            {savingLoyalty && <Loader2 className="w-4 h-4 animate-spin" />}
            Guardar configuración
          </button>
          </>}
        </div>}

        {activeTab === "holidays" && <div className="pt-4 space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Días feriados</CardTitle>
              <CardDescription>Configura qué días el negocio cierra o aplica un recargo especial.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="space-y-1">
                  <Label>Desde</Label>
                  <Input type="date" value={holidayForm.date} onChange={e => setHolidayForm(p => ({ ...p, date: e.target.value }))} />
                </div>
                <div className="space-y-1">
                  <Label>Hasta (opcional)</Label>
                  <Input type="date" min={holidayForm.date} value={holidayForm.endDate} onChange={e => setHolidayForm(p => ({ ...p, endDate: e.target.value }))} />
                </div>
                <div className="space-y-1 sm:col-span-2">
                  <Label>Nombre del feriado</Label>
                  <Input placeholder="ej. Año Nuevo" value={holidayForm.name} onChange={e => setHolidayForm(p => ({ ...p, name: e.target.value }))} />
                </div>
              </div>
              <div className="space-y-1">
                <Label>Tipo</Label>
                <select className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm" value={holidayForm.type} onChange={e => setHolidayForm(p => ({ ...p, type: e.target.value }))}>
                  <option value="CLOSED">Cerrado</option>
                  <option value="SURCHARGE">Abierto con recargo</option>
                </select>
              </div>
              {holidayForm.type === "SURCHARGE" && (
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <Label>Tipo de recargo</Label>
                    <select className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm" value={holidayForm.surchargeType} onChange={e => setHolidayForm(p => ({ ...p, surchargeType: e.target.value }))}>
                      <option value="PERCENT">Porcentaje (%)</option>
                      <option value="FIXED">Monto fijo ($)</option>
                    </select>
                  </div>
                  <div className="space-y-1">
                    <Label>{holidayForm.surchargeType === "PERCENT" ? "Porcentaje" : "Monto"}</Label>
                    <Input type="number" min="0" placeholder={holidayForm.surchargeType === "PERCENT" ? "ej. 20" : "ej. 5000"} value={holidayForm.surchargeValue} onChange={e => setHolidayForm(p => ({ ...p, surchargeValue: e.target.value }))} />
                  </div>
                </div>
              )}
              <Button onClick={handleAddHoliday} disabled={savingHoliday || !holidayForm.date || !holidayForm.name} className="gap-2">
                <Plus className="w-4 h-4" />{savingHoliday ? "Guardando..." : "Agregar feriado"}
              </Button>
            </CardContent>
          </Card>

          {holidays.length > 0 && (
            <Card>
              <CardHeader><CardTitle>Feriados configurados</CardTitle></CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {groupHolidays(holidays).map(h => (
                    <div key={h.id} className="flex items-center justify-between rounded-lg border px-4 py-3">
                      <div>
                        <div className="font-medium">{h.name}</div>
                        <div className="text-sm text-muted-foreground">
                          {formatHolidayRange(h.date, h.endDate)}
                          {" · "}
                          {h.type === "CLOSED" ? "Cerrado" : h.surchargeType === "PERCENT" ? `+${h.surchargeValue}%` : `+$${h.surchargeValue?.toLocaleString("es-CL")}`}
                        </div>
                      </div>
                      <Button variant="ghost" size="icon" onClick={() => handleDeleteHoliday(h.ids)}><Trash2 className="w-4 h-4 text-destructive" /></Button>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </div>}

        {activeTab === "team" && <TeamTab />}
      </div>
    </div>
  )
}

type Member = {
  id: string
  role: string
  permissions: Record<string, boolean>
  acceptedAt: string | null
  user: { id: string; name: string | null; email: string }
}

const PERMISSION_LABELS: { key: string; label: string }[] = [
  { key: "services",  label: "Servicios" },
  { key: "staff",     label: "Staff" },
  { key: "reports",   label: "Reportes" },
  { key: "marketing", label: "Marketing" },
  { key: "surveys",   label: "Encuestas" },
  { key: "settings",  label: "Configuración" },
]

function MemberRow({ m, onRemove }: { m: Member; onRemove: (id: string) => void }) {
  const { businessId: bid } = useBusiness()
  const [perms, setPerms] = useState<Record<string, boolean>>(m.permissions ?? {})
  const [expanded, setExpanded] = useState(false)
  const [saving, setSaving] = useState(false)
  const [resending, setResending] = useState(false)

  async function handleResend() {
    setResending(true)
    try {
      const res = await fetch("/api/businesses/members", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: m.user.email, name: m.user.name, businessId: bid }),
      })
      if (res.ok) toast.success("Invitación reenviada")
      else toast.error("Error al reenviar")
    } finally {
      setResending(false)
    }
  }

  async function savePerms() {
    setSaving(true)
    await fetch(`/api/businesses/members/${m.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ permissions: perms, businessId: bid }),
    })
    setSaving(false)
    toast.success("Permisos actualizados")
  }

  return (
    <div className="rounded-xl border border-border bg-muted/20 overflow-hidden">
      <div className="flex items-center gap-3 p-3">
        <div className="w-9 h-9 rounded-full bg-sky-500/20 flex items-center justify-center text-sky-400 font-bold text-sm flex-shrink-0">
          {(m.user.name || m.user.email)[0].toUpperCase()}
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-medium text-foreground truncate">{m.user.name || m.user.email}</p>
          <p className="text-xs text-muted-foreground truncate">{m.user.email}</p>
        </div>
        <div className="flex items-center gap-2 flex-shrink-0">
          <span className="px-2 py-0.5 rounded-full text-xs font-medium border bg-violet-500/15 text-violet-400 border-violet-400/30">
            Recepcionista
          </span>
          {!m.acceptedAt && (
            <>
              <span className="px-2 py-0.5 rounded-full text-xs border bg-amber-400/10 text-amber-400 border-amber-400/20">Pendiente</span>
              <Button size="sm" variant="ghost" className="h-7 px-2 text-xs text-muted-foreground hover:text-sky-400"
                onClick={handleResend} disabled={resending}>
                {resending ? "Enviando…" : "Reenviar"}
              </Button>
            </>
          )}
          <Button size="sm" variant="ghost" className="h-7 px-2 text-muted-foreground hover:text-foreground text-xs"
            onClick={() => setExpanded(e => !e)}>
            {expanded ? "Ocultar" : "Permisos"}
          </Button>
          <Button size="sm" variant="ghost" className="h-7 w-7 p-0 text-muted-foreground hover:text-red-400"
            onClick={() => onRemove(m.id)}>
            <Trash2 className="w-3.5 h-3.5" />
          </Button>
        </div>
      </div>

      {expanded && (
        <div className="border-t border-border px-4 py-3 space-y-3">
          <p className="text-xs text-muted-foreground uppercase tracking-wider">Acceso adicional</p>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {PERMISSION_LABELS.map(({ key, label }) => {
              const checked = perms[key] ?? false
              return (
                <label key={key} className={`flex items-center gap-2.5 p-2.5 rounded-lg border cursor-pointer transition-colors ${checked ? "border-sky-400/40 bg-sky-500/10" : "border-border bg-muted/20 hover:border-border/80"}`}>
                  <input type="checkbox" className="sr-only" checked={checked}
                    onChange={e => setPerms(p => ({ ...p, [key]: e.target.checked }))} />
                  <div className={`w-4 h-4 rounded flex items-center justify-center flex-shrink-0 border transition-colors ${checked ? "bg-sky-500 border-sky-500" : "border-border"}`}>
                    {checked && <svg className="w-2.5 h-2.5 text-white" viewBox="0 0 10 8" fill="none"><path d="M1 4l3 3 5-6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/></svg>}
                  </div>
                  <span className={`text-xs font-medium ${checked ? "text-sky-400" : "text-muted-foreground"}`}>{label}</span>
                </label>
              )
            })}
          </div>
          <Button size="sm" className="gap-1.5" onClick={savePerms} disabled={saving}>
            {saving ? <Loader2 className="w-3 h-3 animate-spin" /> : <CheckCircle2 className="w-3 h-3" />}
            {saving ? "Guardando..." : "Guardar permisos"}
          </Button>
        </div>
      )}
    </div>
  )
}

function TeamTab() {
  const { businessId: bid } = useBusiness()
  const [members, setMembers] = useState<Member[]>([])
  const [email, setEmail] = useState("")
  const [name, setName] = useState("")
  const [inviting, setInviting] = useState(false)
  const [inviteUrl, setInviteUrl] = useState("")

  useEffect(() => {
    if (!bid) return
    fetch(`/api/businesses/members?businessId=${bid}`).then(r => r.json()).then(d => setMembers(d.members || []))
  }, [bid])

  async function handleInvite() {
    if (!email) return
    setInviting(true)
    try {
      const res = await fetch("/api/businesses/members", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, name, businessId: bid }),
      })
      const text = await res.text()
      let d: { inviteUrl?: string; error?: string } = {}
      try { d = JSON.parse(text) } catch { /* non-JSON response */ }
      if (res.ok && d.inviteUrl) {
        setInviteUrl(d.inviteUrl)
        setEmail(""); setName("")
        fetch(`/api/businesses/members?businessId=${bid}`).then(r => r.json()).then(d => setMembers(d.members || []))
      } else if (res.status === 401 || res.status === 307 || res.status === 302) {
        toast.error("Sesión expirada, recarga la página")
      } else {
        toast.error(d.error || `Error al invitar (${res.status})`)
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err)
      toast.error(`Error: ${msg}`)
      console.error("[handleInvite]", err)
    } finally {
      setInviting(false)
    }
  }

  async function handleRemove(id: string) {
    if (!confirm("¿Eliminar este miembro?")) return
    await fetch(`/api/businesses/members/${id}?businessId=${bid}`, { method: "DELETE" })
    setMembers(m => m.filter(x => x.id !== id))
    toast.success("Miembro eliminado")
  }

  const receptionists = members.filter(m => m.role === "RECEPTIONIST")

  return (
    <div className="pt-4 space-y-4">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2"><UserPlus className="w-4 h-4 text-sky-400" /> Invitar recepcionista</CardTitle>
          <CardDescription>El recepcionista tendrá acceso a turnos, clientes y pagos. Puedes ampliar sus permisos desde aquí.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          {inviteUrl ? (
            <div className="space-y-3">
              <p className="text-sm text-muted-foreground">Invitación creada. Comparte este link o espera que llegue el email:</p>
              <div className="flex gap-2">
                <Input value={inviteUrl} readOnly className="font-mono text-xs" />
                <Button variant="outline" size="icon" onClick={() => { navigator.clipboard.writeText(inviteUrl); toast.success("Link copiado") }}>
                  <Copy className="w-4 h-4" />
                </Button>
              </div>
              <Button variant="ghost" size="sm" className="text-muted-foreground" onClick={() => setInviteUrl("")}>
                Invitar otro
              </Button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="space-y-1">
                <Label>Nombre</Label>
                <Input placeholder="Nombre recepcionista" value={name} onChange={e => setName(e.target.value)} />
              </div>
              <div className="space-y-1">
                <Label>Email *</Label>
                <Input type="email" placeholder="correo@ejemplo.com" value={email} onChange={e => setEmail(e.target.value)} />
              </div>
              <div className="flex items-end">
                <Button className="w-full gap-2" onClick={handleInvite} disabled={inviting || !email}>
                  <Mail className="w-4 h-4" />
                  {inviting ? "Enviando..." : "Enviar invitación"}
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {receptionists.length > 0 && (
        <Card>
          <CardHeader><CardTitle>Recepcionistas</CardTitle></CardHeader>
          <CardContent className="space-y-2">
            {receptionists.map(m => (
              <MemberRow key={m.id} m={m} onRemove={handleRemove} />
            ))}
          </CardContent>
        </Card>
      )}
    </div>
  )
}

export default function SettingsPage() {
  return (
    <Suspense>
      <SettingsContent />
    </Suspense>
  )
}
