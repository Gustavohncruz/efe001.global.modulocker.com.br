import { useMemo, useState, type FC } from 'react'
import {
  IconCircleCheck,
  IconCircleDashedX,
  IconListNumbers,
} from '@tabler/icons-react'
import { Input } from '@/components/form'
import { Modal, SkeletonCard } from '@/components/common'
import { FormWrapper } from '@/components/wrappers-view'
import { useTheme } from '@/theme'
import { useExecSQL } from './use-exec-sql'
import { ResultQuery } from './result-query'
import { ResultScript } from './result-script'
import { ScriptExample } from './script-example'
import { TableList } from './table-list'

const QuerySQLViewer: FC<{ serialNumber: string }> = ({ serialNumber }) => {
  const [modalWarning, setModalWarning] = useState(false)

  const { theme } = useTheme()

  const {
    formik,
    loadingPostExecSQL,
    isScriptCommand,
    hasWarningKeywords,
    dataRows,
    setQuery,
    appendToQuery,
  } = useExecSQL({ serialNumber })

  const handleSubmitWithWarning = () => {
    if (hasWarningKeywords || isScriptCommand) {
      setModalWarning(true)
      return
    }
    formik.handleSubmit()
  }

  const dataWarning = useMemo(
    () =>
      isScriptCommand
        ? {
            title: 'Execução de Script',
            text: 'Este comando irá executar um script no dispositivo. Tem certeza que deseja continuar?',
          }
        : {
            title: 'Comando sensível via Query',
            text: 'Tem certeza que deseja executar o comando?',
          },
    [isScriptCommand],
  )

  const Icon = dataRows.result ? IconCircleCheck : IconCircleDashedX
  const resultColor = dataRows.result ? theme.text.success : theme.text.error
  const resultLabel = dataRows.result ? 'Sucesso' : 'Erro'

  const resultContent = useMemo(() => {
    if (isScriptCommand) {
      if (loadingPostExecSQL) {
        return <SkeletonCard mode="object" lineCount={10} />
      }
      return <ResultScript result={dataRows.rows} />
    }
    if (loadingPostExecSQL) {
      return <SkeletonCard mode="table" columnCount={4} lineCount={10} />
    }
    return <ResultQuery rows={dataRows.rows || []} />
  }, [isScriptCommand, loadingPostExecSQL, dataRows.rows])

  return (
    <>
      <div className="min-h-0 flex-1 overflow-auto">
        <div className="flex justify-end mb-2">
          <ScriptExample onSelect={setQuery} />
        </div>
        <FormWrapper
          formik={formik}
          confirmLabel="Execute"
          confirmDisabled={!formik.values.query}
          onConfirm={handleSubmitWithWarning}
        >
          <Input
            name="query"
            rows={3}
            placeholder="Digite aqui sua Query ou Script"
          />
        </FormWrapper>

        {!isScriptCommand && (
          <div className="mt-3">
            <TableList onSelect={appendToQuery} />
          </div>
        )}

        {dataRows.result !== undefined && (
          <div className="my-5 flex flex-col gap-1">
            <div className="flex gap-2 items-center">
              <Icon size={20} color={resultColor} />
              Resultado: <span className="uppercase">{resultLabel}</span>
            </div>
            {dataRows.size !== undefined && dataRows.size > 0 && (
              <div className="flex gap-2 items-center">
                <IconListNumbers size={20} color={theme.text.opacity} />
                Linhas: <span>{dataRows.size}</span>
              </div>
            )}
          </div>
        )}
        {resultContent}
      </div>

      <Modal
        open={modalWarning}
        title={dataWarning.title}
        text={dataWarning.text}
        onConfirm={() => {
          formik.handleSubmit()
          setModalWarning(false)
        }}
        onClose={() => setModalWarning(false)}
      />
    </>
  )
}

export { QuerySQLViewer }
