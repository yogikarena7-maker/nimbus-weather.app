import { Droplets } from 'lucide-react'
import { WeatherIcon } from '@/components/weather-icon'
import { formatWeekday, toTemperature } from '@/lib/format'
import type { DailyPoint, Unit } from '@/lib/types'
import { describeWeather } from '@/lib/weather-codes'

export function DailyForecast({
  days,
  currentTemperature,
  unit,
}: {
  days: DailyPoint[]
  currentTemperature: number
  unit: Unit
}) {
  const weekMin = Math.min(...days.map((day) => day.min))
  const weekMax = Math.max(...days.map((day) => day.max))
  const span = Math.max(1, weekMax - weekMin)
  const position = (value: number) =>
    Math.max(0, Math.min(100, ((value - weekMin) / span) * 100))

  return (
    <section aria-labelledby="daily-heading" className="flex flex-col gap-5">
      <h2 id="daily-heading" className="font-serif text-3xl md:text-4xl">
        The week ahead
      </h2>
      <ol className="flex flex-col rounded-3xl border border-border bg-card px-4 py-2 sm:px-5">
        {days.map((day, index) => (
          <li
            key={day.date}
            className="grid grid-cols-[3.25rem_1.25rem_2.5rem_1fr_2.5rem] items-center gap-2.5 border-b border-border py-3.5 text-sm last:border-b-0 sm:grid-cols-[5.5rem_1.25rem_3.5rem_2.25rem_1fr_2.25rem] sm:gap-3 sm:py-4"
          >
            <span className="font-medium">
              {index === 0 ? 'Today' : formatWeekday(day.date)}
            </span>
            <WeatherIcon code={day.code} isDay className="size-5" />
            <span className="sr-only">{describeWeather(day.code).label}.</span>
            <span className="hidden items-center gap-1 text-xs tabular-nums text-muted-foreground sm:flex">
              <Droplets aria-hidden="true" className="size-3" />
              <span className="sr-only">Chance of precipitation</span>
              {day.precipitationProbability}%
            </span>
            <span className="text-right tabular-nums text-muted-foreground">
              <span className="sr-only">Low </span>
              {toTemperature(day.min, unit)}°
            </span>
            <span aria-hidden="true" className="relative h-1.5 rounded-full bg-accent">
              <span
                className="absolute inset-y-0 rounded-full bg-gradient-to-r from-primary/40 to-primary"
                style={{
                  left: `${position(day.min)}%`,
                  right: `${100 - position(day.max)}%`,
                }}
              />
              {index === 0 && (
                <span
                  className="absolute top-1/2 size-3 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-background bg-foreground"
                  style={{ left: `${position(currentTemperature)}%` }}
                />
              )}
            </span>
            <span className="text-right font-medium tabular-nums">
              <span className="sr-only">High </span>
              {toTemperature(day.max, unit)}°
            </span>
          </li>
        ))}
      </ol>
    </section>
  )
}
