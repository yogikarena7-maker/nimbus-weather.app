import { getWeather, parseCoordinate } from '@/lib/open-meteo'

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const latitude = parseCoordinate(searchParams.get('lat'), 90)
  const longitude = parseCoordinate(searchParams.get('lon'), 180)

  if (latitude === null || longitude === null) {
    return Response.json({ error: 'Invalid coordinates.' }, { status: 400 })
  }

  try {
    const weather = await getWeather(latitude, longitude)
    return Response.json(weather, { headers: { 'Cache-Control': 'public, max-age=300' } })
  } catch {
    return Response.json(
      { error: 'The weather service is unavailable right now. Try again shortly.' },
      { status: 502 },
    )
  }
}
