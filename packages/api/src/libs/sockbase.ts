import { APIContext } from '../@types'
import type { SockbaseAPI } from '../@types/sockbase'

const getAdmissionsAsync = async (c: APIContext, eventId: string): Promise<SockbaseAPI.CircleAdmissionResult[]> => {
  const response = await fetch(`${c.env.SOCKBASE_API_URL}/api/v3/events/${eventId}/admissions`, {
    method: 'GET',
    headers: {
      Authorization: `Bearer ${c.env.SOCKBASE_API_KEY}`
    }
  })
  console.log(eventId, response.url)
  if (!response.ok) {
    throw new Error(`Failed to fetch events: ${response.status} ${response.statusText}`)
  }

  const results = (await response.json()) as SockbaseAPI.CircleAdmissionResult[]
  return results.map((e) => ({
    ...e,
    admittedAt: e.admittedAt ? new Date(e.admittedAt) : null
  }))
}

export default {
  getAdmissionsAsync
}
