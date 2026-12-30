import { prisma } from "@/lib/prisma"

export const CLOSED_DAY_ERROR = "El club está cerrado ese día"

/** `date` en formato YYYY-MM-DD */
export async function isClubClosed(businessId: string, date: string): Promise<boolean> {
  const count = await prisma.clubHoliday.count({
    where: { businessId, type: "CLOSED", date: new Date(date.slice(0, 10)) },
  })
  return count > 0
}
