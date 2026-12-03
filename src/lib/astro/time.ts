import { DateTime } from "luxon";
import type { TimePrecision } from "@/lib/people/types";

/**
 * Converts a civil birth date and time at the birth place into a UTC instant, using the IANA time zone
 * database, which includes historical daylight-saving rules (Brazil changed them almost every year).
 * An unknown birth time is taken as local noon, the usual convention for a solar chart.
 */
export function birthInstant(birthDate: string, birthTime: string, timePrecision: TimePrecision, timeZone: string): Date {
  const time = timePrecision === "unknown" || !birthTime ? "12:00" : birthTime;
  const local = DateTime.fromISO(`${birthDate}T${time}`, { zone: timeZone });
  if (!local.isValid) throw new Error(`Invalid birth date, time or time zone: ${birthDate} ${time} ${timeZone}`);
  return local.toUTC().toJSDate();
}
