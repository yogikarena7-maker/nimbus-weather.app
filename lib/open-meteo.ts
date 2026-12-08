import type { Place, WeatherData } from '@/lib/types'

const FORECAST_URL = 'https://api.open-meteo.com/v1/forecast'
const GEOCODING_URL = 'https://geocoding-api.open-meteo.com/v1/search'

const CURRENT_FIELDS = [
  'temperature_2m',
  'relative_humidity_2m',
  'apparent_temperature',
  'is_day',
  'precipitation',
  'weather_code',
  'cloud_cover',
  'surface_pressure',
  'wind_speed_10m',
  'wind_direction_10m',
  'wind_gusts_10m',
].join(',')

const HOURLY_FIELDS = [
  'temperature_2m',
  'weather_code',
  'precipitation_probability',
  'is_day',
  'visibility',
  'uv_index',
].join(',')

const DAILY_FIELDS = [
  'weather_code',
  'temperature_2m_max',
  'temperature_2m_min',
  'sunrise',
  'sunset',
  'uv_index_max',
  'precipitation_probability_max',
  'precipitation_sum',
].join(',')

export const DEFAULT_PLACE: Place = {
  name: 'Tokyo',
  region: 'Japan',
  latitude: 35.6895,
  longitude: 139.6917,
}

export function parseCoordinate(value: string | null | undefined, limit: number) {
  if (value === null || value === undefined || value.trim() === '') return null
  const parsed = Number(value)
  return Number.isFinite(parsed) && Math.abs(parsed) <= limit ? parsed : null
}

export async function getWeather(latitude: number, longitude: number): Promise<WeatherData> {
  const params = new URLSearchParams({
    latitude: latitude.toFixed(4),
    longitude: longitude.toFixed(4),
    current: CURRENT_FIELDS,
    hourly: HOURLY_FIELDS,
    daily: DAILY_FIELDS,
    timezone: 'auto',
    forecast_days: '7',
  })

  const response = await fetch(`${FORECAST_URL}?${params}`, { next: { revalidate: 600 } })
  if (!response.ok) throw new Error(`Open-Meteo forecast responded ${response.status}`)

  const json = await response.json()
  const { current, hourly, daily } = json

  const hourKey = String(current.time).slice(0, 13)
  const start = Math.max(
    0,
    (hourly.time as string[]).findIndex((time) => time.slice(0, 13) === hourKey),
  )

  return {
    timezone: json.timezone ?? 'UTC',
    current: {
      time: current.time,
      temperature: current.temperature_2m ?? 0,
      apparentTemperature: current.apparent_temperature ?? 0,
      humidity: current.relative_humidity_2m ?? 0,
      isDay: current.is_day === 1,
      precipitation: current.precipitation ?? 0,
      code: current.weather_code ?? 0,
      cloudCover: current.cloud_cover ?? 0,
      pressure: current.surface_pressure ?? 0,
      windSpeed: current.wind_speed_10m ?? 0,
      windDirection: current.wind_direction_10m ?? 0,
      windGusts: current.wind_gusts_10m ?? 0,
      visibility: (hourly.visibility?.[start] ?? 0) / 1000,
      uvIndex: hourly.uv_index?.[start] ?? 0,
    },
    hourly: (hourly.time as string[]).slice(start, start + 24).map((time, offset) => {
      const index = start + offset
      return {
        time,
        temperature: hourly.temperature_2m[index] ?? 0,
        code: hourly.weather_code[index] ?? 0,
        precipitationProbability: hourly.precipitation_probability?.[index] ?? 0,
        isDay: hourly.is_day[index] === 1,
      }
    }),
    daily: (daily.time as string[]).map((date, index) => ({
      date,
      code: daily.weather_code[index] ?? 0,
      max: daily.temperature_2m_max[index] ?? 0,
      min: daily.temperature_2m_min[index] ?? 0,
      sunrise: daily.sunrise[index],
      sunset: daily.sunset[index],
      uvMax: daily.uv_index_max?.[index] ?? 0,
      precipitationProbability: daily.precipitation_probability_max?.[index] ?? 0,
      precipitationSum: daily.precipitation_sum?.[index] ?? 0,
    })),
  }
}

type GeocodingResult = {
  name: string
  latitude: number
  longitude: number
  country?: string
  admin1?: string
}

export async function searchPlaces(query: string): Promise<Place[]> {
  const params = new URLSearchParams({ name: query, count: '6', language: 'en', format: 'json' })
  const response = await fetch(`${GEOCODING_URL}?${params}`, { next: { revalidate: 86400 } })
  if (!response.ok) throw new Error(`Open-Meteo geocoding responded ${response.status}`)

  const json = await response.json()
  return ((json.results ?? []) as GeocodingResult[]).map((result) => ({
    name: result.name,
    region: [result.admin1, result.country].filter(Boolean).join(', ') || undefined,
    latitude: result.latitude,
    longitude: result.longitude,
  }))
}
