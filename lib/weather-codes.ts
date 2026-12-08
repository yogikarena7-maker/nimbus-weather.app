export type Mood = 'clear' | 'cloudy' | 'fog' | 'rain' | 'snow' | 'storm'

export type Condition = {
  label: string
  mood: Mood
  intensity: number
}

const CONDITIONS: Record<number, Condition> = {
  0: { label: 'Clear sky', mood: 'clear', intensity: 0 },
  1: { label: 'Mainly clear', mood: 'clear', intensity: 0 },
  2: { label: 'Partly cloudy', mood: 'cloudy', intensity: 0 },
  3: { label: 'Overcast', mood: 'cloudy', intensity: 0 },
  45: { label: 'Fog', mood: 'fog', intensity: 0 },
  48: { label: 'Freezing fog', mood: 'fog', intensity: 0 },
  51: { label: 'Light drizzle', mood: 'rain', intensity: 0.2 },
  53: { label: 'Drizzle', mood: 'rain', intensity: 0.3 },
  55: { label: 'Heavy drizzle', mood: 'rain', intensity: 0.45 },
  56: { label: 'Freezing drizzle', mood: 'rain', intensity: 0.3 },
  57: { label: 'Heavy freezing drizzle', mood: 'rain', intensity: 0.45 },
  61: { label: 'Light rain', mood: 'rain', intensity: 0.4 },
  63: { label: 'Rain', mood: 'rain', intensity: 0.7 },
  65: { label: 'Heavy rain', mood: 'rain', intensity: 1 },
  66: { label: 'Freezing rain', mood: 'rain', intensity: 0.5 },
  67: { label: 'Heavy freezing rain', mood: 'rain', intensity: 0.9 },
  71: { label: 'Light snow', mood: 'snow', intensity: 0.35 },
  73: { label: 'Snow', mood: 'snow', intensity: 0.65 },
  75: { label: 'Heavy snow', mood: 'snow', intensity: 1 },
  77: { label: 'Snow grains', mood: 'snow', intensity: 0.3 },
  80: { label: 'Light showers', mood: 'rain', intensity: 0.45 },
  81: { label: 'Showers', mood: 'rain', intensity: 0.7 },
  82: { label: 'Violent showers', mood: 'rain', intensity: 1 },
  85: { label: 'Snow showers', mood: 'snow', intensity: 0.5 },
  86: { label: 'Heavy snow showers', mood: 'snow', intensity: 0.9 },
  95: { label: 'Thunderstorm', mood: 'storm', intensity: 0.85 },
  96: { label: 'Thunderstorm with hail', mood: 'storm', intensity: 0.95 },
  99: { label: 'Severe thunderstorm', mood: 'storm', intensity: 1 },
}

export function describeWeather(code: number): Condition {
  return CONDITIONS[code] ?? { label: 'Unsettled', mood: 'cloudy', intensity: 0 }
}
