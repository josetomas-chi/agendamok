type Holiday = { id: string; date: string; name: string; type: string; surchargeType: string | null; surchargeValue: number | null }

export type HolidayGroup<T> = T & { ids: string[]; endDate: string }

/** Une en un solo período los días consecutivos con el mismo nombre, tipo y recargo. */
export function groupHolidays<T extends Holiday>(holidays: T[]): HolidayGroup<T>[] {
  const groups: HolidayGroup<T>[] = []
  for (const h of [...holidays].sort((a, b) => a.date.localeCompare(b.date))) {
    const day = h.date.slice(0, 10)
    const group = groups.find(g =>
      g.name === h.name && g.type === h.type && g.surchargeType === h.surchargeType && g.surchargeValue === h.surchargeValue &&
      Date.parse(day) - Date.parse(g.endDate) <= 86_400_000,
    )
    if (group) {
      group.ids.push(h.id)
      group.endDate = day
    } else {
      groups.push({ ...h, ids: [h.id], endDate: day })
    }
  }
  return groups
}

export function formatHolidayRange(start: string, end: string): string {
  const format = (date: string) =>
    new Date(date).toLocaleDateString("es-CL", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" })
  return start.slice(0, 10) === end.slice(0, 10) ? format(start) : `${format(start)} al ${format(end)}`
}

type HolidayForm = { date: string; endDate: string; name: string; type: string; surchargeType: string; surchargeValue: string }

/** Crea o edita un período: `editingIds` son los días que ya lo componían. */
export async function saveHolidayPeriod(businessId: string, form: HolidayForm, holidays: Holiday[], editingIds: string[]) {
  const end = form.endDate || form.date
  if (end < form.date) return { error: "La fecha final es anterior a la inicial" }

  const current = new Map(holidays.filter(h => editingIds.includes(h.id)).map(h => [h.date.slice(0, 10), h.id]))
  const taken = new Set(holidays.filter(h => !editingIds.includes(h.id)).map(h => h.date.slice(0, 10)))
  const dates: string[] = []
  for (const d = new Date(form.date); d.toISOString().slice(0, 10) <= end; d.setUTCDate(d.getUTCDate() + 1)) {
    const key = d.toISOString().slice(0, 10)
    if (!taken.has(key)) dates.push(key)
    if (dates.length > 92) return { error: "El período máximo es de 3 meses" }
  }
  if (dates.length === 0) return { error: "Esas fechas ya están cargadas" }

  const url = `/api/businesses/${businessId}/club-holidays`
  const surcharge = form.type === "SURCHARGE"
  for (const date of dates) {
    const id = current.get(date)
    const r = await fetch(id ? `${url}/${id}` : url, {
      method: id ? "PATCH" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        date, name: form.name, type: form.type,
        surchargeType: surcharge ? form.surchargeType : null,
        surchargeValue: surcharge ? Number(form.surchargeValue) || 0 : null,
      }),
    })
    if (!r.ok) return { error: "No se pudo guardar el período completo, revisa la lista" }
  }

  // Los días que salen del rango se borran al final, solo si todo lo demás se guardó
  for (const [date, id] of current) {
    if (dates.includes(date)) continue
    const r = await fetch(`${url}/${id}`, { method: "DELETE" })
    if (!r.ok) return { error: "No se pudieron quitar todos los días, revisa la lista" }
  }
  return { count: dates.length }
}
