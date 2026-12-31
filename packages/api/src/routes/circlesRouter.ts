import { Hono } from 'hono'
import { SoleilCircle, SoleilCircleStatus } from 'soleil'
import APIError from '../libs/APIError'
import requiredLogin from '../middlewares/requiredLogin'
import type { APIEnv } from '../@types'

const circlesRouter = new Hono<APIEnv>()

circlesRouter.get('/circles/:eventCode/:circleCode', requiredLogin, async (c) => {
  const { eventCode, circleCode } = c.req.param()
  const prisma = c.get('prisma')

  const event = await prisma.event.findUnique({
    where: { code: eventCode },
    include: { organization: true }
  })
  if (!event) {
    throw new APIError('not-found', 'event-not-found', 'Event not found')
  }

  const circle = await prisma.circle.findUnique({
    where: { code: circleCode }
  })
  if (!circle) {
    throw new APIError('not-found', 'circle-not-found', 'Circle not found')
  }

  const results: SoleilCircle = {
    name: circle.name,
    spaceNumber: circle.spaceNumber,
    status: circle.status,
    isAdmitted: null
  }
  return c.json(results)
})

circlesRouter.post('/circles/:eventCode/:circleCode/status', requiredLogin, async (c) => {
  const { eventCode, circleCode } = c.req.param()
  const prisma = c.get('prisma')

  const event = await prisma.event.findUnique({
    where: { code: eventCode },
    include: { organization: true }
  })
  if (!event) {
    throw new APIError('not-found', 'event-not-found', 'Event not found')
  }

  const circle = await prisma.circle.findUnique({
    where: { code: circleCode }
  })
  if (!circle) {
    throw new APIError('not-found', 'circle-not-found', 'Circle not found')
  }

  const { status } = await c.req.json() as { status: SoleilCircleStatus }

  await prisma.circle.update({
    where: { code: circleCode },
    data: {
      status,
      updatedAt: new Date()
    }
  })

  return c.json({ success: true })
})

export default circlesRouter
