import { FiltersProvider } from '@/contexts/filters-context'
import { InvitesList } from './list'

const VoltstationInvites = () => {
  return (
    <FiltersProvider>
      <InvitesList />
    </FiltersProvider>
  )
}

export default VoltstationInvites
