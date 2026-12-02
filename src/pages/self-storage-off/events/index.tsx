import { FiltersProvider } from '@/contexts/filters-context'
import { EventsList } from './list'

const SelfStorageOffEvents = () => {
  return (
    <FiltersProvider>
      <EventsList />
    </FiltersProvider>
  )
}

export default SelfStorageOffEvents
