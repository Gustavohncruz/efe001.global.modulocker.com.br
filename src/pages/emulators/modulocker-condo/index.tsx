import { commonHeaders } from '@/helpers/headers'
import { EmulatorInstancesPage } from '../modulocker-evo'
import { EmulatorKind } from '../types'

const EmulatorsModulockerCondo = () => (
  <EmulatorInstancesPage
    kind={EmulatorKind.modulockerLegacy}
    contentHeader={commonHeaders.emulators.modulockerCondo}
  />
)

export default EmulatorsModulockerCondo
