import { commonHeaders } from '@/helpers/headers'
import { EmulatorInstancesPage } from '../modulocker-evo'
import { EmulatorKind } from '../types'

const EmulatorsModulockerSelfStorage = () => (
  <EmulatorInstancesPage
    kind={EmulatorKind.modulockerSelfStorage}
    contentHeader={commonHeaders.emulators.modulockerSelfStorage}
  />
)

export default EmulatorsModulockerSelfStorage
