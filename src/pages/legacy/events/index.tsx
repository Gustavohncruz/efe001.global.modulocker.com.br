import { FiltersProvider } from '@/contexts/filters-context'
import { EventsList } from './list'

const LegacyEvents = () => {
  return (
    <FiltersProvider>
      <EventsList />
    </FiltersProvider>
  )
}

export default LegacyEvents
