import { useMemo, useState, type FC } from 'react'
import { useNavigate } from 'react-router-dom'
import { useFormik } from 'formik'
import toast from 'react-hot-toast'
import classNames from 'classnames'
import { IconArrowBackUp, IconTrashX } from '@tabler/icons-react'
import {
  buildApiPayload,
  BuilderLocker,
  computeBoxAssignment,
  computeLockerComplete,
  computeUndoUpdates,
  formValuesToBoxes,
  FunctionalButton,
  getAvailableBoxesRules,
  getInitialValues,
  getModuleDescription,
  getModuleFormInitialValues,
  isSizeDisabled,
  Modal,
  Spinner
} from '@/components/common'
import { Button, Input } from '@/components/form'
import { useTheme } from '@/theme'
import type { IModulesResponse, ModuleInitialValues } from '../../types'
import { useServicesLockerManager } from '../services'
import { useOriginPath } from '@/hooks/useOriginPath'

// Texto sugerido no campo de descrição: acompanha a composição enquanto o usuário não
// escreve nada. Na edição, um módulo que não teve box mexido mantém a descrição já
// gravada — o texto gerado hoje pode não ser o mesmo que valia quando o módulo foi criado.
const suggestedDescription = (
  values: ModuleInitialValues,
  module?: IModulesResponse
) => {
  const boxes = formValuesToBoxes(values)

  if (module) {
    const initial = getModuleFormInitialValues(module)
    const unchanged = boxes.every(
      ({ key, value }) => initial[key as keyof ModuleInitialValues] === value
    )
    if (unchanged) return module.description
  }

  return getModuleDescription(boxes)
}

interface LockerManagerProps {
  module?: IModulesResponse
}

const LockerManager: FC<LockerManagerProps> = ({ module }) => {
  const isEdit = !!module
  const navigate = useNavigate()

  const listPath = useOriginPath('/template/modules')
  const { theme, isMobile } = useTheme()

  const { saveModule, isLoading } = useServicesLockerManager(isEdit)

  const [deleteAll, setDeleteAll] = useState(false)
  const [discardModule, setDiscardModule] = useState(false)
  const [disablePrincipal, setDisablePrincipal] = useState(false)
  // `null` = mostrar o texto sugerido. O que o usuário digita vale até a composição
  // mudar: cada box incluído/removido volta a preencher o campo com a sugestão.
  const [userDescription, setUserDescription] = useState<string | null>(null)

  const [isPrincipal, setIsPrincipal] = useState(() => module?.isHmi ?? false)

  const [selectedBox, setSelectedBox] = useState(() => {
    if (!module) return 1
    const boxes = formValuesToBoxes(getModuleFormInitialValues(module))
    const firstEmpty = boxes.find((b) => b.value === 'empty')
    return firstEmpty ? firstEmpty.key : boxes[boxes.length - 1].key
  })

  const formInitialValues = useMemo(
    () => getModuleFormInitialValues(module),
    [module]
  )

  const formik = useFormik({
    initialValues: formInitialValues,
    onSubmit: async () => {
      const { filteredBoxes, isHmi } = buildApiPayload(formik.values)
      const payload = {
        id: module?.id,
        description:
          userDescription ?? suggestedDescription(formik.values, module),
        code: module?.code,
        isHmi,
        boxes: filteredBoxes
      }
      toast
        .promise(saveModule(payload), {
          loading: 'Salvando módulo...',
          success: 'Módulo salvo com sucesso!'
        })
        .then(() => {
          navigate(listPath)
        })
    }
  })

  const boxes = useMemo(() => formValuesToBoxes(formik.values), [formik.values])

  const availableBoxes = useMemo(
    () => boxes.filter((b) => b.value === 'empty'),
    [boxes]
  )

  const hasControl = useMemo(
    () => boxes.some((b) => b.value === 'Control'),
    [boxes]
  )

  const lockerEmpty = useMemo(
    () => boxes.every((b) => b.value === 'empty'),
    [boxes]
  )

  const descriptionValue =
    userDescription ?? suggestedDescription(formik.values, module)

  const lockerComplete = useMemo(
    () => computeLockerComplete(availableBoxes.length, descriptionValue),
    [availableBoxes.length, descriptionValue]
  )

  const availableBoxesRules = useMemo(
    () => getAvailableBoxesRules(availableBoxes.length, isPrincipal),
    [availableBoxes.length, isPrincipal]
  )

  const handleAssignBox = (box: number, size: string) => {
    const updates = computeBoxAssignment(box, size)
    updates.forEach(([key, value]) => formik.setFieldValue(key, value))

    const assignedKeys = new Set(updates.map(([key]) => key))
    const next = availableBoxes.find((b) => !assignedKeys.has(String(b.key)))
    setSelectedBox(next ? next.key : -1)
    setUserDescription(null)
  }

  const handleUndoBox = () => {
    const updates = computeUndoUpdates(boxes)
    if (!updates.length) return
    updates.forEach(([key, value]) => formik.setFieldValue(key, value))
    setSelectedBox(Number(updates[0][0]))
    setUserDescription(null)
  }

  const handleClearAll = () => {
    formik.setValues(getInitialValues())
    setDeleteAll(false)
    setIsPrincipal(false)
    setSelectedBox(1)
    setUserDescription(null)
  }

  const handleGoBack = () => navigate(listPath)

  const handlePrincipal = () => {
    if (hasControl) {
      setDisablePrincipal(true)
    } else if (availableBoxes.length < 10) {
      setDisablePrincipal(true)
    } else {
      setIsPrincipal((prev) => !prev)
    }
  }

  const handleAlertSave = () => {
    if (availableBoxes.length > 0) {
      toast.error('É necessário preencher todos os boxes para salvar o módulo.')
      return
    }
    if (descriptionValue.trim().length < 15) {
      toast.error(
        'A descrição deve ter no mínimo 15 caracteres para ser válida.'
      )
      return
    }
    formik.handleSubmit()
  }

  const handleBackOrDiscard = () => {
    if (!lockerComplete && !isEdit) {
      setDiscardModule(true)
    } else {
      handleGoBack()
    }
  }

  return (
    <>
      <Spinner active={isLoading} />

      <div
        className={classNames(
          'flex w-full gap-6',
          isMobile ? 'flex-col' : 'flex-row'
        )}
      >
        <div className="flex flex-row justify-center gap-4">
          <div
            className="flex justify-center gap-3 rounded-lg border-2 p-3"
            style={{ borderColor: theme.border.secondary }}
          >
            <BuilderLocker
              data={boxes}
              selectedBox={selectedBox === -1 ? undefined : selectedBox}
              size={isMobile ? 'lg' : 'xl'}
            />

            <div className="flex flex-col items-center gap-2">
              {(
                [
                  { size: 'P', label: 'P' },
                  { size: 'M', label: 'M' },
                  { size: 'G', label: 'G' },
                  { size: 'GG', label: 'GG' },
                  { size: 'XG', label: 'XG' },
                  { size: 'Control', label: 'C' }
                ] as const
              ).map(({ size, label }) => (
                <FunctionalButton
                  key={size}
                  Icon={<span className="text-sm font-semibold">{label}</span>}
                  fn={() => handleAssignBox(selectedBox, size)}
                  disabled={
                    selectedBox === -1 ||
                    availableBoxes.length === 0 ||
                    isSizeDisabled(size, availableBoxesRules) ||
                    (size === 'Control' && hasControl)
                  }
                  tooltip={false}
                  size="medium"
                />
              ))}

              <FunctionalButton
                Icon={<IconArrowBackUp size={20} />}
                fn={handleUndoBox}
                disabled={lockerEmpty}
                size="medium"
              />
              <FunctionalButton
                Icon={<IconTrashX size={20} />}
                fn={() => setDeleteAll(true)}
                disabled={lockerEmpty}
                size="medium"
              />
            </div>
          </div>
        </div>

        <div className="flex flex-1 flex-col justify-between gap-4">
          <div className="flex flex-col gap-4">
            <Input
              name="description"
              label="Descrição"
              value={descriptionValue}
              onChange={(e) => setUserDescription(e.target.value.toUpperCase())}
              rows={3}
              required
            />

            <label className="flex cursor-pointer items-center gap-2">
              <button
                type="button"
                role="switch"
                aria-checked={isPrincipal}
                onClick={handlePrincipal}
                className="relative inline-flex h-4 w-10 shrink-0 items-center rounded-full transition-colors duration-200"
                style={{
                  backgroundColor: isPrincipal
                    ? '#FF650066'
                    : theme.border.secondary
                }}
              >
                <span
                  className={classNames(
                    'absolute h-5 w-5 rounded-full shadow transition-all duration-200',
                    isPrincipal ? 'right-0' : 'left-0'
                  )}
                  style={{
                    backgroundColor: isPrincipal ? '#FF6500' : '#FFFFFF'
                  }}
                />
              </button>
              <span className="text-sm" style={{ color: theme.text.primary }}>
                {isMobile ? 'Principal' : 'Módulo principal'}
              </span>
            </label>
          </div>

          <div className="flex flex-wrap gap-3 mt-3 justify-end">
            <Button
              label={!lockerComplete && !isEdit ? 'Descartar' : 'Voltar'}
              variant="primary"
              onClick={handleBackOrDiscard}
            />
            <Button
              label="Salvar"
              variant="primary"
              onClick={handleAlertSave}
              disabled={isLoading}
            />
          </div>
        </div>
      </div>

      {/* Modals */}
      <Modal
        open={deleteAll}
        title="Excluir todos os boxes"
        text="Confirma a exclusão dos boxes criados?"
        onClose={() => setDeleteAll(false)}
        onConfirm={handleClearAll}
      />

      <Modal
        open={discardModule}
        title="Descartar configuração do módulo"
        text="Tem certeza que deseja descartar o módulo?"
        onClose={() => setDiscardModule(false)}
        onConfirm={handleGoBack}
        confirmText="Descartar"
      />

      <Modal
        open={disablePrincipal}
        title="Módulo Principal"
        text={
          hasControl
            ? 'É necessário remover o controle do modulocker para então desabilitar o modo Módulo Principal.'
            : 'A posição reservada para o controle do modulocker está ocupada por box(es). É necessário desocupar o espaço para definir o Módulo Principal.'
        }
        onClose={() => setDisablePrincipal(false)}
        onConfirm={() => setDisablePrincipal(false)}
        confirmText="Entendido"
        closeText="Fechar"
      />
    </>
  )
}

export { LockerManager }
