import { FiltersProvider } from '@/contexts/filters-context'
import { InvitesList } from './list'

const Invites = () => {
  return (
    <FiltersProvider>
      <InvitesList />
    </FiltersProvider>
  )
}

export default Invites
