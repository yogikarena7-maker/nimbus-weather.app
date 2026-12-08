'use client'

import dynamic from 'next/dynamic'
import { Component, type ReactNode } from 'react'
import { getSkyPalette } from '@/lib/sky'
import type { WeatherSceneProps } from './weather-scene'

const WeatherScene = dynamic(() => import('./weather-scene'), { ssr: false })

// Devices without WebGL keep the gradient sky instead of crashing the page.
class SceneBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false }

  static getDerivedStateFromError() {
    return { failed: true }
  }

  render() {
    return this.state.failed ? null : this.props.children
  }
}

export function SceneBackdrop(props: WeatherSceneProps) {
  const palette = getSkyPalette(props.mood, props.isDay)

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-0">
      <div
        className="absolute inset-0"
        style={{ background: `linear-gradient(to bottom, ${palette.top}, ${palette.bottom})` }}
      >
        <SceneBoundary>
          <WeatherScene {...props} />
        </SceneBoundary>
      </div>
      <div className="absolute inset-x-0 top-0 h-40 bg-gradient-to-b from-background/70 to-transparent" />
      <div className="absolute inset-y-0 left-0 hidden w-2/3 bg-gradient-to-r from-background/65 to-transparent md:block" />
      <div className="absolute inset-x-0 bottom-0 h-3/4 bg-gradient-to-t from-background via-background/60 to-transparent" />
    </div>
  )
}
