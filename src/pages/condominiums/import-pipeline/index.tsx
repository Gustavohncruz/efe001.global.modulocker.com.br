import { FiltersProvider } from '@/contexts/filters-context'
import { ImportPipelineList } from './list'

const ImportPipeline = () => (
  <FiltersProvider>
    <ImportPipelineList />
  </FiltersProvider>
)

export default ImportPipeline
