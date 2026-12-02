import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ContentWrapper, PageContent } from '@/components/wrappers-view'
import { FunctionalButton } from '@/components/common'
import { CodeValue } from '@/components/common/code-value'
import { useTheme } from '@/theme'
import type { ContentHeader } from '@/types/common'
import { SelectModulocker } from '../../components'
import { ModulockerStatus } from '../components/view-components'
import { CommandButtons, CommandFunction } from '../transformers'
import { resolveFunctionality } from '../components/functionalities'
import { commonHeaders } from '@/helpers/headers'

const commandCenterHeader: ContentHeader = commonHeaders.legacy.commandCenter

const CommandCenterList = ({ serialNumber }: { serialNumber?: string }) => {
  const [modulocker, setModulocker] = useState<{
    serialNumber?: string
    mlId?: string
  }>({ serialNumber, mlId: undefined })

  const navigate = useNavigate()

  const { isMobile } = useTheme()

  // ## LÓGICA DA VISUALIZAÇÃO E EXECUÇÃO DOS COMANDOS ## //
  const commandFunction = CommandFunction(modulocker.serialNumber) // Gerencia as funcionalidades disponíveis e a lógica de execução dos comandos com base no número de série do modulocker
  const { currentView, setCurrentView } = commandFunction // Gerencia a funcionalidade atualmente selecionada e a função para atualizá-la
  const { filteredButtons } = CommandButtons(
    modulocker.serialNumber,
    commandFunction
  ) // Retorna os botões de funcionalidade filtrados com base no número de série do modulocker e na função de comando
  const FunctionalityComponent = resolveFunctionality(currentView) // Define o componente a ser renderizado com base na funcionalidade selecionada
  // ## LÓGICA DA VISUALIZAÇÃO E EXECUÇÃO DOS COMANDOS ## //

  const onChangeModulocker = (serialNumber: string, mlId?: string) => {
    setModulocker({ serialNumber, mlId })
  }

  useEffect(() => {
    if (modulocker.serialNumber) {
      navigate(`/legacy/commandcenter/${modulocker.serialNumber}`)
      setCurrentView(null)
    }
  }, [modulocker.serialNumber])

  return (
    <>
      <ContentWrapper contentHeader={commandCenterHeader}>
        <PageContent>
          <div className="grid grid-cols-12 gap-4">
            <div className="col-span-12 md:col-span-5">
              <SelectModulocker
                modulocker={modulocker.serialNumber}
                setModulocker={onChangeModulocker}
              />
            </div>
            <div className="col-span-12 md:col-span-7">
              <div
                className={
                  isMobile
                    ? 'flex justify-between'
                    : 'flex justify-end items-end gap-2'
                }
              >
                {Boolean(modulocker.serialNumber) && (
                  <>
                    {isMobile && (
                      <div>
                        <ModulockerStatus sn={modulocker.serialNumber ?? ''} />
                      </div>
                    )}
                    <div className="flex flex-col items-end">
                      {!isMobile && (
                        <ModulockerStatus sn={modulocker.serialNumber ?? ''} />
                      )}
                      <CodeValue valueType="copy">
                        {modulocker.serialNumber ?? ''}
                      </CodeValue>
                    </div>
                  </>
                )}
              </div>
            </div>
            <div className="col-span-12">
              <div className="flex flex-wrap gap-2 my-3">
                {filteredButtons.map((button) => (
                  <FunctionalButton
                    key={button.id}
                    label={button.label}
                    Icon={button.Icon}
                    fn={button.fn}
                    disabled={button.disabled}
                    active={currentView === (button.view ?? button.id)}
                  />
                ))}
              </div>
            </div>
            <div className="col-span-12">
              {FunctionalityComponent && modulocker && (
                <FunctionalityComponent
                  serialNumber={modulocker.serialNumber ?? ''}
                  mlId={modulocker.mlId ?? ''}
                />
              )}
            </div>
          </div>
        </PageContent>
      </ContentWrapper>
      {commandFunction.modal}
    </>
  )
}

export { CommandCenterList }
