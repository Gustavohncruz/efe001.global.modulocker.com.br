import { useMemo } from 'react'
import { SkeletonCard, TdItem } from '@/components/common'
import { useServicesGetListDb } from '../../services'
import { FuncContainerTitle } from '../view-components'
import { useTheme } from '@/theme'
import dayjs from 'dayjs'

const ListDbViewer = ({ serialNumber }: { serialNumber: string }) => {
  const { dbList, getDbList, loadingDbList } =
    useServicesGetListDb(serialNumber)

  const { theme, isTablet, isMobile } = useTheme()

  const list = useMemo(() => dbList?.files, [dbList])
  return (
    <FuncContainerTitle
      title="Listar Bancos de Dados"
      fn={getDbList}
      loading={loadingDbList}
    >
      {loadingDbList ? (
        <div className="flex flex-col gap-2">
          <SkeletonCard mode="card" lineCount={1} />
          <SkeletonCard mode="card" lineCount={1} />
          <SkeletonCard mode="card" lineCount={1} />
        </div>
      ) : (
        <div className="flex flex-col gap-2">
          {!isTablet && !isMobile && (
            <div className="flex justify-between pt-3 pb-2 px-4">
              <div className="text-sm font-bold uppercase">Arquivo</div>
              <div className="text-sm font-bold uppercase">
                Data de Inclusão
              </div>
            </div>
          )}
          {list?.map(({ fileUrl, uploadedAt }) => {
            const fileName = fileUrl.split('/')
            return (
              <div
                key={fileUrl}
                className="grid grid-cols-4 gap-2 justify-between rounded-xl border p-4 shadow-sm"
                style={{
                  backgroundColor: theme.background.primary,
                  borderColor: theme.border.secondary,
                }}
              >
                {isTablet || isMobile ? (
                  <>
                    <TdItem
                      attribute="Arquivo"
                      value={fileName[fileName.length - 1]}
                      colProps="col-span-4"
                    />
                    <TdItem
                      attribute="Data de Inclusão"
                      value={dayjs(uploadedAt).format('DD/MM/YYYY HH:mm:ss')}
                      colProps="col-span-4"
                    />
                  </>
                ) : (
                  <>
                    <div className="text-sm col-span-3">
                      {fileName[fileName.length - 1]}
                    </div>
                    <div className="text-sm text-end col-span-1">
                      {dayjs(uploadedAt).format('DD/MM/YYYY HH:mm:ss')}
                    </div>
                  </>
                )}
              </div>
            )
          })}
        </div>
      )}
    </FuncContainerTitle>
  )
}

export { ListDbViewer }
