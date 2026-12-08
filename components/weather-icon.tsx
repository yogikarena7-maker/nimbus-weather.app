import {
  Cloud,
  CloudDrizzle,
  CloudFog,
  CloudLightning,
  CloudMoon,
  CloudRain,
  CloudSnow,
  CloudSun,
  Moon,
  Sun,
} from 'lucide-react'
import { describeWeather } from '@/lib/weather-codes'

function pickIcon(code: number, isDay: boolean) {
  const { mood } = describeWeather(code)
  if (mood === 'clear') return isDay ? Sun : Moon
  if (mood === 'cloudy') return code === 2 ? (isDay ? CloudSun : CloudMoon) : Cloud
  if (mood === 'fog') return CloudFog
  if (mood === 'snow') return CloudSnow
  if (mood === 'storm') return CloudLightning
  return code <= 57 ? CloudDrizzle : CloudRain
}

export function WeatherIcon({
  code,
  isDay,
  className,
}: {
  code: number
  isDay: boolean
  className?: string
}) {
  const Icon = pickIcon(code, isDay)
  return <Icon aria-hidden="true" className={className} />
}
