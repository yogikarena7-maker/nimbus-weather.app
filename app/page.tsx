import { WeatherApp } from '@/components/weather-app'
import { DEFAULT_PLACE, getWeather, parseCoordinate } from '@/lib/open-meteo'
import type { Place } from '@/lib/types'

type SearchParams = Record<string, string | string[] | undefined>

function first(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value
}

function resolvePlace(params: SearchParams): Place {
  const latitude = parseCoordinate(first(params.lat), 90)
  const longitude = parseCoordinate(first(params.lon), 180)
  if (latitude === null || longitude === null) return DEFAULT_PLACE

  return {
    name: first(params.name)?.slice(0, 80) || 'Selected location',
    region: first(params.region)?.slice(0, 120) || undefined,
    latitude,
    longitude,
  }
}

export default async function Home({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const place = resolvePlace(await searchParams)
  const weather = await getWeather(place.latitude, place.longitude).catch(() => null)

  return <WeatherApp initialPlace={place} initialWeather={weather} />
}
