import { FiltersProvider } from '@/contexts/filters-context'
import { EventsList } from './list'

const VoltstationEvents = () => {
  return (
    <FiltersProvider>
      <EventsList />
    </FiltersProvider>
  )
}

export default VoltstationEvents
