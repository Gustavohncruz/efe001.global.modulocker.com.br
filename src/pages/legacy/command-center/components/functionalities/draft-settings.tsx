import { DraftSettings } from '@/components/common'
import { FuncContainerTitle } from '../view-components'
import {
  useServicesCommandCenter,
  useServicesGetDraftSettings,
} from '../../services'

const DraftSettingsViewer = ({ serialNumber }: { serialNumber: string }) => {
  const { draftSettings, loadingDraftSettings, getDraftSettings } =
    useServicesGetDraftSettings(serialNumber)

  const { postDraftSettings } = useServicesCommandCenter()
  return (
    <FuncContainerTitle
      title="Draft Settings"
      fn={getDraftSettings}
      loading={loadingDraftSettings}
    >
      <DraftSettings
        serialNumber={serialNumber}
        data={draftSettings}
        loading={loadingDraftSettings}
        fnPost={postDraftSettings}
      />
    </FuncContainerTitle>
  )
}

export { DraftSettingsViewer }
