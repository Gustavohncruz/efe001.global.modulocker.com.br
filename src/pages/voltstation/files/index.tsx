import { FiltersProvider } from '@/contexts/filters-context'
import { FilesList } from './list'

const VoltstationFiles = () => {
  return (
    <FiltersProvider>
      <FilesList />
    </FiltersProvider>
  )
}

export default VoltstationFiles
