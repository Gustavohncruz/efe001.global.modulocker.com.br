import { EventsList } from './list'
import type { EventsParams } from '../types'

const Events = ({ event }: { event: EventsParams }) => {
  return <EventsList event={event} />
}

export default Events
