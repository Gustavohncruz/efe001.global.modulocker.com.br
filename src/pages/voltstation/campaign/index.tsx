import { FiltersProvider } from '@/contexts/filters-context'
import { CampaignList } from './list'

const VoltstationCampaign = () => {
  return (
    <FiltersProvider>
      <CampaignList />
    </FiltersProvider>
  )
}

export default VoltstationCampaign
