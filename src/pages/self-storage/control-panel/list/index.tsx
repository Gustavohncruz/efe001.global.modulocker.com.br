import { useNavigate } from 'react-router-dom'
import { ContentWrapper, PageContent } from '@/components/wrappers-view'
import { EmptyState } from '@/components/common'
import { commonHeaders } from '@/helpers/headers'
import { DevicePanel, SelectModulocker } from '../components'

const ControlPanelList = ({ serialNumber }: { serialNumber?: string }) => {
  const navigate = useNavigate()

  return (
    <ContentWrapper contentHeader={commonHeaders.selfStorage.controlPanel}>
      <PageContent>
        <div className="flex flex-col gap-6">
          <div className="grid grid-cols-12">
            <div className="col-span-12 md:col-span-5">
              <SelectModulocker
                modulocker={serialNumber}
                setModulocker={(value) =>
                  navigate(`/guarda-volumes/control-panel/${value}`)
                }
              />
            </div>
          </div>

          {serialNumber ? (
            <DevicePanel key={serialNumber} serialNumber={serialNumber} />
          ) : (
            <EmptyState message="Selecione um Modulocker para ver o painel." />
          )}
        </div>
      </PageContent>
    </ContentWrapper>
  )
}

export { ControlPanelList }
