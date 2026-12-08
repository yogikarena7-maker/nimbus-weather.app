import type { Unit } from '@/lib/types'

const COMPASS = [
  'N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE',
  'S', 'SSW', 'SW', 'WSW', 'W', 'WNW', 'NW', 'NNW',
]

export function toTemperature(celsius: number, unit: Unit) {
  return Math.round(unit === 'c' ? celsius : (celsius * 9) / 5 + 32)
}

export function toSpeed(kmh: number, unit: Unit) {
  return Math.round(unit === 'c' ? kmh : kmh * 0.621371)
}

export function speedUnit(unit: Unit) {
  return unit === 'c' ? 'km/h' : 'mph'
}

export function toDistance(km: number, unit: Unit) {
  const value = unit === 'c' ? km : km * 0.621371
  return value >= 10 ? Math.round(value) : Math.round(value * 10) / 10
}

export function distanceUnit(unit: Unit) {
  return unit === 'c' ? 'km' : 'mi'
}

export function toPrecipitation(mm: number, unit: Unit) {
  return unit === 'c' ? Math.round(mm * 10) / 10 : Math.round((mm / 25.4) * 100) / 100
}

export function precipitationUnit(unit: Unit) {
  return unit === 'c' ? 'mm' : 'in'
}

function to12Hour(hour: number) {
  return { hour: hour % 12 === 0 ? 12 : hour % 12, suffix: hour < 12 ? 'AM' : 'PM' }
}

export function formatHour(iso: string) {
  const { hour, suffix } = to12Hour(Number(iso.slice(11, 13)))
  return `${hour} ${suffix}`
}

export function formatClock(iso: string) {
  const { hour, suffix } = to12Hour(Number(iso.slice(11, 13)))
  return `${hour}:${iso.slice(14, 16)} ${suffix}`
}

export function formatWeekday(iso: string, style: 'short' | 'long' = 'short') {
  return new Intl.DateTimeFormat('en-US', { weekday: style, timeZone: 'UTC' }).format(
    new Date(`${iso.slice(0, 10)}T00:00:00Z`),
  )
}

export function minutesOfDay(iso: string) {
  return Number(iso.slice(11, 13)) * 60 + Number(iso.slice(14, 16))
}

export function compassDirection(degrees: number) {
  return COMPASS[Math.round(degrees / 22.5) % 16]
}

export function uvLabel(index: number) {
  if (index < 3) return 'Low'
  if (index < 6) return 'Moderate'
  if (index < 8) return 'High'
  if (index < 11) return 'Very high'
  return 'Extreme'
}
