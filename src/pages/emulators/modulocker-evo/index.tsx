import { useCallback, useMemo, useState } from 'react'
import {
  AddItemButton,
  DataTable,
  FullScreenModal,
  RefreshButton
} from '@/components/common'
import { ContentWrapper, PageContent } from '@/components/wrappers-view'
import { commonHeaders } from '@/helpers/headers'
import { useTheme } from '@/theme'
import type { ContentHeader } from '@/types/common'
import {
  emulatorInstanceActions,
  EmulatorKind,
  type IEmulatorInstance
} from '../types'
import {
  InstanceActions,
  instanceColumns,
  ModalCreateInstance
} from './components'
import { EmulatorScreen } from './screen'
import { useServicesEmulatorInstances } from './services'

interface EmulatorInstancesPageProps {
  kind: EmulatorKind
  contentHeader: ContentHeader
}

/**
 * @param kind produto cujas instâncias a página lista e cria
 * @param contentHeader cabeçalho da página
 */
const EmulatorInstancesPage = ({
  kind,
  contentHeader
}: EmulatorInstancesPageProps) => {
  const { theme } = useTheme()
  const [modalCreate, setModalCreate] = useState(false)
  const [opened, setOpened] = useState<IEmulatorInstance | null>(null)

  const { instances, isLoading, isValidating, refetchInstances } =
    useServicesEmulatorInstances(kind)

  const columns = useMemo(() => instanceColumns(theme), [theme])
  const openScreen = useCallback(
    (instance: IEmulatorInstance) => setOpened(instance),
    []
  )

  return (
    <ContentWrapper contentHeader={contentHeader}>
      <PageContent>
        <div className="mb-3.5 flex items-center justify-end gap-2">
          <RefreshButton
            onClick={refetchInstances}
            loading={isLoading || isValidating}
          />
          <AddItemButton
            label="Nova instância"
            onClick={() => setModalCreate(true)}
          />
        </div>

        <DataTable
          columns={columns}
          data={instances}
          getRowKey={(instance) => instance.id}
          loading={isLoading}
          minWidth={720}
          emptyMessage="Nenhuma instância criada ainda."
          onRowClick={(instance) => {
            if (emulatorInstanceActions(instance.runtime).canOpen)
              openScreen(instance)
          }}
          renderRowAction={(instance) => (
            <InstanceActions
              data={instance}
              refetch={refetchInstances}
              onOpen={openScreen}
            />
          )}
        />

        <ModalCreateInstance
          kind={kind}
          open={modalCreate}
          onClose={() => setModalCreate(false)}
          onCreated={refetchInstances}
        />

        <FullScreenModal
          open={Boolean(opened)}
          title={opened ? `Emulador · ${opened.name}` : ''}
          onClose={() => setOpened(null)}
        >
          {opened && <EmulatorScreen instance={opened} />}
        </FullScreenModal>
      </PageContent>
    </ContentWrapper>
  )
}

const EmulatorsModulockerEvo = () => (
  <EmulatorInstancesPage
    kind={EmulatorKind.modulockerEvo}
    contentHeader={commonHeaders.emulators.modulockerEvo}
  />
)

export { EmulatorInstancesPage }
export default EmulatorsModulockerEvo
