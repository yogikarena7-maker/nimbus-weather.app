import { Droplets } from 'lucide-react'
import { WeatherIcon } from '@/components/weather-icon'
import { formatHour, toTemperature } from '@/lib/format'
import type { HourlyPoint, Unit } from '@/lib/types'
import { describeWeather } from '@/lib/weather-codes'

export function HourlyStrip({ hours, unit }: { hours: HourlyPoint[]; unit: Unit }) {
  return (
    <section
      aria-labelledby="hourly-heading"
      className="rounded-3xl border border-border bg-card backdrop-blur-xl"
    >
      <h2 id="hourly-heading" className="sr-only">
        Next 24 hours
      </h2>
      <ul
        tabIndex={0}
        aria-label="Hourly forecast, scrollable"
        className="flex snap-x snap-mandatory gap-1 overflow-x-auto scroll-pl-3 overscroll-x-contain rounded-3xl p-3 [scrollbar-width:thin] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60"
      >
        {hours.map((hour, index) => (
          <li
            key={hour.time}
            className="flex min-w-[4rem] shrink-0 snap-start flex-col items-center gap-2 rounded-2xl px-2 py-3 text-sm first:bg-accent sm:min-w-[4.25rem]"
          >
            <span className="text-xs text-muted-foreground">
              {index === 0 ? 'Now' : formatHour(hour.time)}
            </span>
            <WeatherIcon code={hour.code} isDay={hour.isDay} className="size-5" />
            <span className="sr-only">{describeWeather(hour.code).label},</span>
            <span className="font-medium tabular-nums">{toTemperature(hour.temperature, unit)}°</span>
            <span className="flex items-center gap-1 text-xs tabular-nums text-muted-foreground">
              <Droplets aria-hidden="true" className="size-3" />
              <span className="sr-only">Chance of precipitation</span>
              {hour.precipitationProbability}%
            </span>
          </li>
        ))}
      </ul>
    </section>
  )
}
