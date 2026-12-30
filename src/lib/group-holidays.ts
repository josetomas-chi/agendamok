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
