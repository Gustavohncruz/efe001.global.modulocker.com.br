import { useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { ContentWrapper, PageContent } from '@/components/wrappers-view'
import { RefreshButton } from '@/components/common'
import { useAppDataStore } from '@/store'
import type { ContentHeader } from '@/types/common'
import { ManufacturedBoardType, type IManufacturingTool } from '../../types'
import { useServicesGetTools, useServicesToolActions } from '../services'
import { ToolSection } from '../components'
import { commonHeaders } from '@/helpers/headers'
import { useCurrentPathWithFilters } from '@/hooks/useOriginPath'

const toolsHeader: ContentHeader = commonHeaders.manufacturing.tools

const BOARD_ORDER = Object.values(ManufacturedBoardType)

// O envio é liberado por perfil (Devops): sem o endpoint no perfil, o botão
// some — o back recusaria o POST de qualquer forma.
const UPLOAD_ENDPOINT = 'POST$manufacturing-tools'

const ToolsList = () => {
  const navigate = useNavigate()

  const origin = useCurrentPathWithFilters()

  const { endpoints } = useAppDataStore()
  const { toolsData, getTools, isLoading, isValidating } = useServicesGetTools()
  const { downloadTool, downloadingTool } = useServicesToolActions()

  const canUpload = endpoints?.includes(UPLOAD_ENDPOINT) ?? false

  const byBoard = useMemo(() => {
    const map = new Map<string, IManufacturingTool>()
    toolsData?.forEach((tool) => map.set(tool.boardType, tool))
    return map
  }, [toolsData])

  return (
    <ContentWrapper contentHeader={toolsHeader}>
      <PageContent>
        <div className="flex w-full items-center justify-end">
          <RefreshButton
            onClick={() => getTools()}
            loading={isLoading || isValidating || downloadingTool}
          />
        </div>

        <div className="flex flex-col gap-4">
          {BOARD_ORDER.map((boardType) => (
            <ToolSection
              key={boardType}
              boardType={boardType}
              tool={byBoard.get(boardType)}
              canUpload={canUpload}
              loading={isLoading || downloadingTool}
              downloading={downloadingTool}
              onDownload={downloadTool}
              onUpload={(board) =>
                navigate(`/fabricacao/ferramentas/add?boardType=${board}`, {
                  state: { from: origin }
                })
              }
            />
          ))}
        </div>
      </PageContent>
    </ContentWrapper>
  )
}

export { ToolsList }
