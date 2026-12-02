import { commonHeaders } from '@/helpers/headers'
import { EmulatorInstancesPage } from '../modulocker-evo'
import { EmulatorKind } from '../types'

const EmulatorsModulockerGuardaVolumes = () => (
  <EmulatorInstancesPage
    kind={EmulatorKind.modulockerGuardaVolumes}
    contentHeader={commonHeaders.emulators.modulockerGuardaVolumes}
  />
)

export default EmulatorsModulockerGuardaVolumes
