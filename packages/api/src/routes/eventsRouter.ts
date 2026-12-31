import { Hono } from 'hono'
import { AdmissionProperty, SoleilCircle, SoleilCircleAppModel, SoleilEvent } from 'soleil'
import APIError from '../libs/APIError'
import sockbase from '../libs/sockbase'
import requiredLogin from '../middlewares/requiredLogin'
import type { APIEnv } from '../@types'
const eventsRouter = new Hono<APIEnv>()

eventsRouter.get('/events', requiredLogin, async (c) => {
  const prisma = c.get('prisma')
  const user = c.get('user')

  const events = await prisma.event.findMany({
    where: {
      organization: {
        organizationUsers: {
          some: {
            userId: user.id
          }
        }
      }
    },
    include: {
      organization: true
    },
    orderBy: {
      date: 'asc'
    }
  })
  const mappedEvents: SoleilEvent[] = events.map(event => ({
    code: event.code,
    name: event.name,
    organization: {
      name: event.organization.name
    },
    date: event.date,
    isConfiguredAdmissionLink: event.sockbaseEventId !== null
  }))
  return c.json(mappedEvents)
})

eventsRouter.get('/events/:code', requiredLogin, async (c) => {
  const { code } = c.req.param()
  const prisma = c.get('prisma')

  const event = await prisma.event.findUnique({
    where: { code },
    include: { organization: true }
  })
  if (!event) {
    throw new APIError('not-found', 'event-not-found', 'Event not found')
  }
  const mappedEvent: SoleilEvent = {
    code: event.code,
    name: event.name,
    organization: {
      name: event.organization.name
    },
    date: event.date,
    isConfiguredAdmissionLink: event.sockbaseEventId !== null
  }
  return c.json(mappedEvent)
})

eventsRouter.post('/events/:code/circles', requiredLogin, async (c) => {
  const { code } = c.req.param()
  const prisma = c.get('prisma')

  const event = await prisma.event.findUnique({
    where: { code },
    include: { organization: true }
  })
  if (!event) {
    throw new APIError('not-found', 'event-not-found', 'Event not found')
  }

  await prisma.circle.deleteMany({
    where: { eventId: event.id }
  })
  
  const circles = await c.req.json() as Record<string, SoleilCircle>
  const createData = Object.entries(circles)
    .map(([circleCode, circle]) => ({
      eventId: event.id,
      code: circleCode,
      name: circle.name,
      spaceNumber: circle.spaceNumber
    }))

  for (const data of createData) {
    await prisma.circle.create({
      data
    })
  }

  return c.json({ success: true })
})

eventsRouter.get('/events/:code/circles', requiredLogin, async (c) => {
  const { code } = c.req.param()
  const prisma = c.get('prisma')

  const event = await prisma.event.findUnique({
    where: { code },
    include: { organization: true }
  })
  if (!event) {
    throw new APIError('not-found', 'event-not-found', 'Event not found')
  }

  const circles = await prisma.circle.findMany({
    where: { eventId: event.id }
  })

  const admissionResults: Record<string, boolean> = {}
  if (event.sockbaseEventId) {
    const properties = await prisma.admissionProperty.findMany({
      where: { eventId: event.id }
    })
    const admissions = await sockbase.getAdmissionsAsync(c, event.sockbaseEventId)
    for (const admission of admissions) {
      const property = properties.find(p => p.hashId === admission.hashId)
      if (property) {
        admissionResults[property.code] = admission.isAdmitted
      }
    }
  }

  const mappedCircles: Record<string, SoleilCircleAppModel> = circles
    .sort((a, b) => a.code.localeCompare(b.code))
    .reduce((acc, circle) => ({
      ...acc,
      [circle.code]: {
        spaceNumber: circle.spaceNumber,
        name: circle.name,
        status: circle.status,
        updatedAt: circle.updatedAt?.getTime() || null,
        isAdmitted: admissionResults[circle.code] ?? null
      }
    }), {})
  return c.json(mappedCircles)
})

eventsRouter.post('/events/:code/admission-properties', requiredLogin, async (c) => {
  const { code } = c.req.param()
  const prisma = c.get('prisma')

  const event = await prisma.event.findUnique({
    where: { code },
    include: { organization: true }
  })
  if (!event) {
    throw new APIError('not-found', 'event-not-found', 'Event not found')
  }

  const body = await c.req.json() as {
    sockbaseEventId: string | null
    admissionProperties: AdmissionProperty[]
  }

  await prisma.event.update({
    where: { id: event.id },
    data: {
      sockbaseEventId: body.sockbaseEventId
    }
  })

  await prisma.admissionProperty.deleteMany({
    where: { eventId: event.id }
  })

  const createData = body.admissionProperties.map(property => ({
    code: property.code,
    hashId: property.hashId
  }))

  for (const data of createData) {
    await prisma.admissionProperty.create({
      data: {
        eventId: event.id,
        code: data.code,
        hashId: data.hashId
      }
    })
  }

  return c.json({ success: true })
})

export default eventsRouter
