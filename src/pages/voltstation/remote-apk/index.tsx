import { FiltersProvider } from '@/contexts/filters-context'
import { RemoteApkList } from './list'

const VoltstationRemoteApk = () => {
  return (
    <FiltersProvider>
      <RemoteApkList />
    </FiltersProvider>
  )
}

export default VoltstationRemoteApk
