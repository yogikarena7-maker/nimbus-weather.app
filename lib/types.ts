export type Unit = 'c' | 'f'

export type Place = {
  name: string
  region?: string
  latitude: number
  longitude: number
}

export type CurrentWeather = {
  time: string
  temperature: number
  apparentTemperature: number
  humidity: number
  isDay: boolean
  precipitation: number
  code: number
  cloudCover: number
  pressure: number
  windSpeed: number
  windDirection: number
  windGusts: number
  visibility: number
  uvIndex: number
}

export type HourlyPoint = {
  time: string
  temperature: number
  code: number
  precipitationProbability: number
  isDay: boolean
}

export type DailyPoint = {
  date: string
  code: number
  max: number
  min: number
  sunrise: string
  sunset: string
  uvMax: number
  precipitationProbability: number
  precipitationSum: number
}

export type WeatherData = {
  timezone: string
  current: CurrentWeather
  hourly: HourlyPoint[]
  daily: DailyPoint[]
}
