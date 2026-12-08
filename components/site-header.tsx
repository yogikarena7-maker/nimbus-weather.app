'use client'

import { LocateFixed } from 'lucide-react'
import { useState } from 'react'
import { LocationSearch } from '@/components/location-search'
import type { Place, Unit } from '@/lib/types'
import { cn } from '@/lib/utils'

const UNITS: { value: Unit; label: string; name: string }[] = [
  { value: 'c', label: '°C', name: 'Celsius' },
  { value: 'f', label: '°F', name: 'Fahrenheit' },
]

export function SiteHeader({
  unit,
  onUnitChange,
  onSelect,
}: {
  unit: Unit
  onUnitChange: (unit: Unit) => void
  onSelect: (place: Place) => void
}) {
  const [status, setStatus] = useState('')

  function locate() {
    if (!navigator.geolocation) {
      setStatus('Location is not supported in this browser.')
      return
    }
    setStatus('Finding your location…')
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        setStatus('')
        onSelect({
          name: 'Current location',
          region: `${coords.latitude.toFixed(2)}°, ${coords.longitude.toFixed(2)}°`,
          latitude: coords.latitude,
          longitude: coords.longitude,
        })
      },
      () => setStatus('Location access was blocked. Search for a city instead.'),
      { timeout: 10000, maximumAge: 600000 },
    )
  }

  return (
    <header className="mx-auto w-full max-w-7xl px-4 pt-4 sm:px-5 sm:pt-5 md:px-10 md:pt-7">
      <div className="flex flex-wrap items-center gap-3 md:flex-nowrap md:gap-6">
        <a href="/" className="font-serif text-3xl leading-none tracking-tight">
          Nimbus<span className="text-primary">.</span>
        </a>

        <div className="order-last w-full md:order-none md:ml-auto md:w-80">
          <LocationSearch onSelect={onSelect} />
        </div>

        <div className="ml-auto flex items-center gap-2 md:ml-0">
          <button
            type="button"
            onClick={locate}
            className="flex size-11 touch-manipulation items-center justify-center rounded-full border border-border bg-card backdrop-blur-xl transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60"
          >
            <LocateFixed aria-hidden="true" className="size-4" />
            <span className="sr-only">Use my current location</span>
          </button>

          <div
            role="group"
            aria-label="Temperature unit"
            className="flex h-11 items-center rounded-full border border-border bg-card p-1 backdrop-blur-xl"
          >
            {UNITS.map((option) => (
              <button
                key={option.value}
                type="button"
                aria-pressed={unit === option.value}
                onClick={() => onUnitChange(option.value)}
                className={cn(
                  'h-full touch-manipulation rounded-full px-3 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60',
                  unit === option.value
                    ? 'bg-primary text-primary-foreground'
                    : 'text-muted-foreground hover:text-foreground',
                )}
              >
                <span aria-hidden="true">{option.label}</span>
                <span className="sr-only">{option.name}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
      <p role="status" className="mt-2 min-h-5 text-left text-xs text-muted-foreground sm:text-sm md:text-right">
        {status}
      </p>
    </header>
  )
}
