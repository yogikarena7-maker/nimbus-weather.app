'use client'

import { useState } from 'react'
import useSWR from 'swr'
import { CurrentConditions } from '@/components/current-conditions'
import { DailyForecast } from '@/components/daily-forecast'
import { HourlyStrip } from '@/components/hourly-strip'
import { MetricsGrid } from '@/components/metrics-grid'
import { SceneBackdrop } from '@/components/scene/scene-backdrop'
import { SiteHeader } from '@/components/site-header'
import { Button } from '@/components/ui/button'
import { fetchJson } from '@/lib/fetcher'
import type { Place, Unit, WeatherData } from '@/lib/types'
import { cn } from '@/lib/utils'
import { describeWeather } from '@/lib/weather-codes'

export function WeatherApp({
  initialPlace,
  initialWeather,
}: {
  initialPlace: Place
  initialWeather: WeatherData | null
}) {
  const [place, setPlace] = useState(initialPlace)
  const [unit, setUnit] = useState<Unit>('c')

  const isInitialPlace =
    place.latitude === initialPlace.latitude && place.longitude === initialPlace.longitude

  const {
    data: weather,
    error,
    isLoading,
    mutate,
  } = useSWR<WeatherData>(
    `/api/weather?lat=${place.latitude}&lon=${place.longitude}`,
    fetchJson,
    {
      fallbackData: isInitialPlace ? (initialWeather ?? undefined) : undefined,
      keepPreviousData: true,
      revalidateOnFocus: false,
      revalidateOnMount: !(isInitialPlace && initialWeather),
      refreshInterval: 10 * 60 * 1000,
    },
  )

  function selectPlace(next: Place) {
    setPlace(next)
    const params = new URLSearchParams({
      lat: next.latitude.toFixed(4),
      lon: next.longitude.toFixed(4),
      name: next.name,
    })
    if (next.region) params.set('region', next.region)
    window.history.replaceState(null, '', `?${params}`)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const condition = weather ? describeWeather(weather.current.code) : null
  const mood = condition?.mood ?? 'clear'
  const isDay = weather?.current.isDay ?? true
  const accent =
    mood === 'clear' && isDay ? 'warm' : mood === 'rain' || mood === 'storm' ? 'cool' : 'ice'

  return (
    <div data-accent={accent} className="relative min-h-svh overflow-x-clip">
      <SceneBackdrop
        mood={mood}
        isDay={isDay}
        cloudCover={weather?.current.cloudCover ?? 0}
        windSpeed={weather?.current.windSpeed ?? 0}
        intensity={condition?.intensity ?? 0}
      />

      <div className="relative z-10 flex min-h-svh flex-col">
        <SiteHeader unit={unit} onUnitChange={setUnit} onSelect={selectPlace} />

        <main
          aria-busy={isLoading}
          className={cn('flex flex-1 flex-col transition-opacity duration-500', isLoading && weather && 'opacity-60')}
        >
          {weather ? (
            <>
              <div className="mx-auto flex min-h-[calc(100svh-8rem)] w-full max-w-7xl flex-col justify-end gap-6 px-4 pb-6 pt-32 sm:gap-8 sm:px-5 sm:pb-8 sm:pt-40 md:px-10 md:pt-10">
                <CurrentConditions place={place} weather={weather} unit={unit} />
                <HourlyStrip hours={weather.hourly} unit={unit} />
              </div>

              <div className="border-t border-border bg-background/75 backdrop-blur-2xl">
                <div className="mx-auto grid w-full max-w-7xl gap-10 px-4 py-10 sm:gap-12 sm:px-5 sm:py-14 md:px-10 md:py-20 lg:grid-cols-[1.15fr_1fr] lg:gap-10">
                  <MetricsGrid weather={weather} unit={unit} />
                  <DailyForecast
                    days={weather.daily}
                    currentTemperature={weather.current.temperature}
                    unit={unit}
                  />
                </div>
              </div>
            </>
          ) : (
            <div
              role={error ? 'alert' : 'status'}
              className="mx-auto flex w-full max-w-7xl flex-1 flex-col items-start justify-end gap-4 px-4 pb-16 sm:px-5 md:px-10 md:pb-20"
            >
              <h1 className="font-serif text-3xl sm:text-4xl md:text-6xl">
                {error ? 'The sky is out of reach' : `Reading the sky over ${place.name}…`}
              </h1>
              {error && (
                <>
                  <p className="max-w-md leading-relaxed text-muted-foreground">{error.message}</p>
                  <Button onClick={() => mutate()}>Try again</Button>
                </>
              )}
            </div>
          )}
        </main>

        <footer className="bg-background/75 backdrop-blur-2xl">
          <div className="mx-auto flex w-full max-w-7xl flex-wrap items-center justify-between gap-3 border-t border-border px-4 py-6 text-sm text-muted-foreground sm:px-5 md:px-10">
            <p>
              Nimbus. Live conditions{weather ? ` in ${weather.timezone.replaceAll('_', ' ')} time` : ''}.
            </p>
            <p>
              Weather data by{' '}
              <a
                href="https://open-meteo.com/"
                target="_blank"
                rel="noreferrer"
                className="text-foreground underline underline-offset-4 hover:text-primary"
              >
                Open-Meteo
              </a>
            </p>
          </div>
        </footer>
      </div>
    </div>
  )
}
