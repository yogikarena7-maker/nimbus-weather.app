import { searchPlaces } from '@/lib/open-meteo'

export async function GET(request: Request) {
  const query = new URL(request.url).searchParams.get('q')?.trim() ?? ''

  if (query.length < 2 || query.length > 80) {
    return Response.json({ error: 'Search must be between 2 and 80 characters.' }, { status: 400 })
  }

  try {
    const places = await searchPlaces(query)
    return Response.json(places, { headers: { 'Cache-Control': 'public, max-age=3600' } })
  } catch {
    return Response.json({ error: 'Location search is unavailable right now.' }, { status: 502 })
  }
}
