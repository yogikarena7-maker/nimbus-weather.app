'use client'

import { MapPin, Search } from 'lucide-react'
import { useEffect, useId, useState } from 'react'
import useSWR from 'swr'
import { fetchJson } from '@/lib/fetcher'
import type { Place } from '@/lib/types'
import { cn } from '@/lib/utils'

export function LocationSearch({ onSelect }: { onSelect: (place: Place) => void }) {
  const listId = useId()
  const [query, setQuery] = useState('')
  const [debounced, setDebounced] = useState('')
  const [open, setOpen] = useState(false)
  const [activeIndex, setActiveIndex] = useState(0)

  useEffect(() => {
    const timer = setTimeout(() => setDebounced(query.trim()), 250)
    return () => clearTimeout(timer)
  }, [query])

  const { data, error, isLoading } = useSWR<Place[]>(
    debounced.length >= 2 ? `/api/geocode?q=${encodeURIComponent(debounced)}` : null,
    fetchJson,
    { keepPreviousData: true, revalidateOnFocus: false },
  )

  const results = debounced.length >= 2 ? (data ?? []) : []
  const showList = open && debounced.length >= 2

  function choose(place: Place) {
    onSelect(place)
    setQuery('')
    setDebounced('')
    setOpen(false)
  }

  function handleKeyDown(event: React.KeyboardEvent<HTMLInputElement>) {
    if (event.nativeEvent.isComposing || event.keyCode === 229) return

    if (event.key === 'ArrowDown') {
      event.preventDefault()
      setOpen(true)
      setActiveIndex((index) => (results.length ? (index + 1) % results.length : 0))
    } else if (event.key === 'ArrowUp') {
      event.preventDefault()
      setActiveIndex((index) =>
        results.length ? (index - 1 + results.length) % results.length : 0,
      )
    } else if (event.key === 'Enter' && showList && results[activeIndex]) {
      event.preventDefault()
      choose(results[activeIndex])
    } else if (event.key === 'Escape') {
      setOpen(false)
    }
  }

  return (
    <div className="relative w-full">
      <label htmlFor={`${listId}-input`} className="sr-only">
        Search for a city
      </label>
      <Search
        aria-hidden="true"
        className="pointer-events-none absolute left-4 top-1/2 z-10 size-4 -translate-y-1/2 text-muted-foreground"
      />
      <input
        id={`${listId}-input`}
        type="text"
        enterKeyHint="search"
        role="combobox"
        aria-expanded={showList}
        aria-controls={listId}
        aria-autocomplete="list"
        aria-activedescendant={
          showList && results[activeIndex] ? `${listId}-option-${activeIndex}` : undefined
        }
        autoComplete="off"
        spellCheck={false}
        placeholder="Search any city"
        value={query}
        onChange={(event) => {
          setQuery(event.target.value)
          setActiveIndex(0)
          setOpen(true)
        }}
        onFocus={() => setOpen(true)}
        onBlur={() => setOpen(false)}
        onKeyDown={handleKeyDown}
        className="h-11 w-full rounded-full border border-border bg-card pl-11 pr-4 text-base text-foreground backdrop-blur-xl placeholder:text-muted-foreground focus-visible:border-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 md:text-sm"
      />

      <ul
        id={listId}
        role="listbox"
        aria-label="Matching locations"
        className={cn(
          'absolute inset-x-0 top-full z-30 mt-2 max-h-[min(60vh,20rem)] overflow-y-auto overscroll-contain rounded-2xl border border-border bg-popover p-1.5 shadow-2xl',
          !showList && 'hidden',
        )}
      >
        {results.map((place, index) => (
          <li
            key={`${place.latitude}-${place.longitude}`}
            id={`${listId}-option-${index}`}
            role="option"
            aria-selected={index === activeIndex}
            onMouseDown={(event) => event.preventDefault()}
            onClick={() => choose(place)}
            onMouseEnter={() => setActiveIndex(index)}
            className={cn(
              'flex cursor-pointer touch-manipulation items-center gap-3 rounded-xl px-3 py-3 text-sm md:py-2.5',
              index === activeIndex && 'bg-accent',
            )}
          >
            <MapPin aria-hidden="true" className="size-4 shrink-0 text-primary" />
            <span className="flex min-w-0 flex-col">
              <span className="truncate font-medium">{place.name}</span>
              {place.region && (
                <span className="truncate text-xs text-muted-foreground">{place.region}</span>
              )}
            </span>
          </li>
        ))}
        {results.length === 0 && (
          <li role="presentation" className="px-3 py-2.5 text-sm text-muted-foreground">
            {error
              ? 'Search is unavailable right now.'
              : isLoading
                ? 'Searching…'
                : 'No places found.'}
          </li>
        )}
      </ul>
    </div>
  )
}
