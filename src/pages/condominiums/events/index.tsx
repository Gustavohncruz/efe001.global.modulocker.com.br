import { FiltersProvider } from '@/contexts/filters-context'
import { EventsList } from './list'

const CondoEvents = () => {
  return (
    <FiltersProvider>
      <EventsList />
    </FiltersProvider>
  )
}

export default CondoEvents
