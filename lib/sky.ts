import type { Mood } from '@/lib/weather-codes'

export type SkyPalette = {
  top: string
  bottom: string
  cloud: string
  light: string
}

const DAY: Record<Mood, SkyPalette> = {
  clear: { top: '#0a1f4a', bottom: '#2f6bc4', cloud: '#e3e9f5', light: '#fff1d6' },
  cloudy: { top: '#141c2e', bottom: '#46587a', cloud: '#cfd7e6', light: '#eef2ff' },
  fog: { top: '#1a1f28', bottom: '#4a525e', cloud: '#aab2c0', light: '#e4e8ee' },
  rain: { top: '#080d18', bottom: '#24344d', cloud: '#8d99b0', light: '#c9d6ee' },
  snow: { top: '#1a2438', bottom: '#55667f', cloud: '#c9d3e3', light: '#f2f6ff' },
  storm: { top: '#05060d', bottom: '#231d3a', cloud: '#4a4f66', light: '#b9bfe6' },
}

const NIGHT: Record<Mood, SkyPalette> = {
  clear: { top: '#03050f', bottom: '#111a3a', cloud: '#5d6a8a', light: '#a9bbff' },
  cloudy: { top: '#05070f', bottom: '#1a2233', cloud: '#4c5670', light: '#9fb0e0' },
  fog: { top: '#090b10', bottom: '#262b34', cloud: '#4c5566', light: '#a8b0c0' },
  rain: { top: '#04060c', bottom: '#141d2e', cloud: '#3f4962', light: '#8fa3cf' },
  snow: { top: '#080c16', bottom: '#2a3447', cloud: '#6c7890', light: '#c4d0ea' },
  storm: { top: '#030308', bottom: '#17132a', cloud: '#2c3045', light: '#9aa0d6' },
}

export function getSkyPalette(mood: Mood, isDay: boolean): SkyPalette {
  return (isDay ? DAY : NIGHT)[mood]
}
