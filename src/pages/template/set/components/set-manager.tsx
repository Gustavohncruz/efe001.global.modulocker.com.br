import {
  IconPrinter,
  IconPlus,
  IconMinus,
  IconAlertTriangle
} from '@tabler/icons-react'
import {
  BuilderLocker,
  BulletPointer,
  describeBoxComposition,
  FunctionalButton,
  HorizontalScrollHint
} from '@/components/common'
import { useTheme, withAlpha } from '@/theme'
import { useEffect, useMemo, useRef, useState, type FC } from 'react'
import { useNavigate } from 'react-router-dom'
import { Button, Input } from '@/components/form'
import { ModalSetAdd } from './modal-set-add'
import { ModalSetPrint } from './modal-set-print'
import type { Box, ISetsResponse, ISetsToPost } from '../../types'
import { useServicesSetManager } from '../services'
import {
  countBoxesBySize,
  findControllerModuleIndex,
  getControllerSlotIndex,
  getModuleStartKeys,
  setResponseToModules,
  validateSet,
  type SetValidation
} from '../transformers'
import classNames from 'classnames'
import toast from 'react-hot-toast'
import { useOriginPath } from '@/hooks/useOriginPath'

const ALERT_EXIT_MS = 250
const AlertMessages: FC<{ validations: SetValidation[] }> = ({
  validations
}) => {
  const { theme } = useTheme()
  const [items, setItems] = useState<SetValidation[]>(validations)
  const [exitingIds, setExitingIds] = useState<Set<string>>(new Set())
  const timeouts = useRef<Map<string, ReturnType<typeof setTimeout>>>(new Map())

  useEffect(() => {
    setItems((prev) => {
      const incomingIds = new Set(validations.map((v) => v.id))
      const prevIds = new Set(prev.map((p) => p.id))
      const additions = validations.filter((v) => !prevIds.has(v.id))
      const removedIds = [...prevIds].filter((id) => !incomingIds.has(id))

      if (removedIds.length) {
        setExitingIds((curr) => {
          const next = new Set(curr)
          removedIds.forEach((id) => next.add(id))
          return next
        })
        removedIds.forEach((id) => {
          const existing = timeouts.current.get(id)
          if (existing) clearTimeout(existing)
          const handle = setTimeout(() => {
            setItems((list) => list.filter((i) => i.id !== id))
            setExitingIds((curr) => {
              const next = new Set(curr)
              next.delete(id)
              return next
            })
            timeouts.current.delete(id)
          }, ALERT_EXIT_MS)
          timeouts.current.set(id, handle)
        })
      }

      if (!additions.length && !removedIds.length) return prev
      return [...prev, ...additions]
    })
  }, [validations])

  useEffect(() => {
    const pending = timeouts.current
    return () => {
      pending.forEach((handle) => clearTimeout(handle))
      pending.clear()
    }
  }, [])

  if (!items.length) return null

  return (
    <div className="flex flex-col gap-1 mb-3 overflow-hidden">
      {items.map((v) => (
        <div
          key={v.id}
          className={classNames(
            'flex justify-center items-center gap-2 text-sm font-medium rounded-lg p-2',
            exitingIds.has(v.id)
              ? 'animate-slide-up-out'
              : 'animate-slide-down-in'
          )}
          style={{
            backgroundColor: withAlpha(theme.text.warning, 0.125),
            color: theme.text.warning,
            border: `1px solid ${theme.text.warning}`
          }}
        >
          <IconAlertTriangle size={16} />
          {v.message}
        </div>
      ))}
    </div>
  )
}

const buildSetDescription = (list: Box[][]) => {
  const composition = describeBoxComposition({
    total: countBoxesBySize(list),
    P: countBoxesBySize(list, 'P'),
    M: countBoxesBySize(list, 'M'),
    G: countBoxesBySize(list, 'G'),
    GG: countBoxesBySize(list, 'GG'),
    XG: countBoxesBySize(list, 'XG'),
    hasControl: countBoxesBySize(list, 'C') > 0
  })

  return `ARMÁRIO INTELIGENTE, COMPOSTO POR ${list.length} MÓDULO${list.length > 1 ? 'S' : ''} CONTENDO ${composition}`
}

const BoxSize: FC<{ size: string; count: number }> = ({ size, count }) => {
  const { theme } = useTheme()
  return (
    <div
      className="flex items-center gap-2 border rounded-lg p-3"
      style={{
        borderColor: theme.border.secondary,
        backgroundColor: theme.background.primary
      }}
    >
      <BulletPointer mode="text">{size}</BulletPointer>
      <div className="text-lg font-mono">{count}</div>
    </div>
  )
}

interface SetManagerProps {
  setData?: ISetsResponse
}

const SetManager: FC<SetManagerProps> = ({ setData }) => {
  const initial = useMemo(
    () => (setData ? setResponseToModules(setData) : { ids: [], boxes: [] }),
    [setData]
  )
  const [openModal, setOpenModal] = useState(false)
  const [openPrintModal, setOpenPrintModal] = useState(false)
  const [selected, setSelected] = useState<string | undefined>(undefined)
  const [list, setList] = useState<Box[][]>(initial.boxes)
  const [modules, setModules] = useState<string[]>(initial.ids)
  // `null` = mostrar o texto sugerido. O que o usuário digita vale até a composição
  // mudar: cada módulo incluído/removido volta a preencher o campo com a sugestão.
  const [userDescription, setUserDescription] = useState<string | null>(null)
  const [dragIndex, setDragIndex] = useState<number | null>(null)
  const [overIndex, setOverIndex] = useState<number | null>(null)

  const { theme, isMobile } = useTheme()
  const navigate = useNavigate()

  const listPath = useOriginPath('/template/set')
  const { saveSet, isLoading } = useServicesSetManager(!!setData)

  const handleAddModule = ({ id, boxes }: { id: string; boxes: Box[] }) => {
    setList((prev) => [...prev, boxes])
    setModules((prev) => [...prev, id])
    setUserDescription(null)
  }

  const handleRemoveModule = (index: number) => {
    setList((prev) => prev.filter((_, i) => i !== index))
    setModules((prev) => prev.filter((_, i) => i !== index))
    setUserDescription(null)
  }

  const handleSave = async () => {
    if (descriptionValue.trim().length < 15) {
      toast.error(
        'A descrição do set deve ter no mínimo 15 caracteres para ser válida.'
      )
      return
    }

    const payload: ISetsToPost = {
      id: setData?.id,
      description: descriptionValue,
      // `address` é 1-based no legado (e em mlsw/templates); a leitura só ordena por
      // ele, mas manter a mesma base evita divergir dos sets já gravados.
      modules: modules.map((moduleId, index) => ({
        address: index + 1,
        module: moduleId
      }))
    }
    toast
      .promise(saveSet(payload), {
        loading: 'Salvando...',
        success: 'Set salvo com sucesso!'
      })
      .then(() => {
        navigate(listPath)
      })
  }

  const reorder = <T,>(arr: T[], from: number, to: number): T[] => {
    const next = [...arr]
    const [moved] = next.splice(from, 1)
    next.splice(to, 0, moved)
    return next
  }

  const handleDragStart = (index: number) => (e: React.DragEvent) => {
    setDragIndex(index)
    e.dataTransfer.effectAllowed = 'move'
    e.dataTransfer.setData('text/plain', String(index))
  }

  const handleDragOver = (index: number) => (e: React.DragEvent) => {
    e.preventDefault()
    e.dataTransfer.dropEffect = 'move'
    if (overIndex !== index) setOverIndex(index)
  }

  const handleDrop = (index: number) => (e: React.DragEvent) => {
    e.preventDefault()
    const from = dragIndex
    setDragIndex(null)
    setOverIndex(null)
    if (from === null || from === index) return
    setList((prev) => reorder(prev, from, index))
    setModules((prev) => reorder(prev, from, index))
  }

  const handleDragEnd = () => {
    setDragIndex(null)
    setOverIndex(null)
  }

  const validations = useMemo<SetValidation[]>(
    () => validateSet(list),
    [list]
  )
  const controllerSlotIndex = useMemo(
    () => getControllerSlotIndex(list.length),
    [list.length]
  )
  const controllerModuleIndex = useMemo(
    () => findControllerModuleIndex(list),
    [list]
  )
  const isControllerMisplaced = controllerModuleIndex !== controllerSlotIndex
  const moduleStartKeys = useMemo(() => getModuleStartKeys(list), [list])

  // Um set cujos módulos não foram mexidos mantém a descrição já gravada — o texto
  // gerado hoje pode não ser o mesmo que valia quando o set foi criado.
  const isUnchangedFromSetData =
    !!setData &&
    modules.length === initial.ids.length &&
    modules.every((id, i) => id === initial.ids[i])

  const suggestedDescription =
    isUnchangedFromSetData && setData
      ? setData.description
      : buildSetDescription(list)

  const descriptionValue = userDescription ?? suggestedDescription

  return (
    <>
      <div className="flex flex-col items-center w-full gap-6">
        <div
          className="flex flex-col items-center w-full border rounded-lg overflow-hidden"
          style={{ borderColor: theme.border.secondary }}
        >
          <div
            className="flex justify-between items-center w-full p-3"
            style={{ backgroundColor: theme.background.primary }}
          >
            <div
              className="flex text-md uppercase"
              style={{ color: theme.text.opacity }}
            >
              Composição
            </div>
            <div className="flex items-center gap-2">
              <FunctionalButton
                label="Imprimir"
                Icon={<IconPrinter size={14} />}
                fn={() => setOpenPrintModal(true)}
                disabled={!list.length}
                size="small"
                textLabel={false}
              />
              <FunctionalButton
                label="Adicionar"
                Icon={<IconPlus size={14} />}
                fn={() => setOpenModal(true)}
                disabled={false}
                size="small"
                textLabel={false}
              />
            </div>
          </div>
          <div className="w-full p-4 sm:p-6">
            {!list.length ? (
              <div
                className="w-49.5 h-92.5 mx-auto border border-dashed rounded-lg flex items-center justify-center text-sm"
                style={{
                  borderColor: theme.border.secondary,
                  color: theme.text.opacity
                }}
              >
                MÓDULO
              </div>
            ) : (
              <>
                <AlertMessages validations={validations} />
                <HorizontalScrollHint className="px-2 py-3">
                  <div className="flex w-max min-w-full justify-center">
                    {list.map((boxes, idx) => (
                      <div
                        key={`${modules[idx]}-${idx}`}
                        draggable
                        onDragStart={handleDragStart(idx)}
                        onDragOver={handleDragOver(idx)}
                        onDrop={handleDrop(idx)}
                        onDragEnd={handleDragEnd}
                        className="relative rounded-lg transition-all cursor-grab active:cursor-grabbing group"
                        style={{
                          opacity: dragIndex === idx ? 0.4 : 1,
                          outline:
                            overIndex === idx && dragIndex !== idx
                              ? `2px dashed ${theme.decoration.main}`
                              : 'none',
                          outlineOffset: 4
                        }}
                      >
                        <button
                          type="button"
                          aria-label="Remover módulo"
                          onClick={(e) => {
                            e.stopPropagation()
                            handleRemoveModule(idx)
                          }}
                          onMouseDown={(e) => e.stopPropagation()}
                          draggable={false}
                          onDragStart={(e) => e.preventDefault()}
                          className="absolute -top-2 -right-2 z-10 flex h-6 w-6 items-center justify-center rounded-full border shadow-sm opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity cursor-pointer"
                          style={{
                            backgroundColor: theme.background.primary,
                            borderColor: theme.border.secondary,
                            color: theme.text.primary
                          }}
                        >
                          <IconMinus size={isMobile ? 10 : 14} />
                        </button>
                        <div
                          className={classNames('border rounded-sm', {
                            ' border-dashed border-red-600':
                              idx === controllerSlotIndex &&
                              isControllerMisplaced,
                            'border-gray-600':
                              idx !== controllerSlotIndex ||
                              !isControllerMisplaced
                          })}
                        >
                          <BuilderLocker
                            data={boxes}
                            size="md"
                            startKey={moduleStartKeys[idx]}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </HorizontalScrollHint>
              </>
            )}
          </div>
        </div>

        <div
          className="flex flex-col items-center w-full border rounded-lg overflow-hidden"
          style={{ borderColor: theme.border.secondary }}
        >
          <div
            className="flex justify-between items-center w-full p-3"
            style={{ backgroundColor: theme.background.primary }}
          >
            <div
              className="flex text-md uppercase"
              style={{ color: theme.text.opacity }}
            >
              Dados do Template
            </div>
          </div>
          <div className="flex flex-col gap-3 p-4 w-full">
            <Input
              label="Descrição"
              value={list.length ? descriptionValue : ''}
              onChange={(e) => setUserDescription(e.target.value.toUpperCase())}
              name="description"
              rows={3}
              required
            />
            <hr
              className="my-2"
              style={{ color: theme.border.secondary, opacity: 0.5 }}
            />
            <div className="text-sm uppercase">Resumo dos Boxes</div>
            <div className="grid grid-cols-6 gap-3">
              <div className="col-span-2">
                <BoxSize size="P" count={countBoxesBySize(list, 'P')} />
              </div>
              <div className="col-span-2">
                <BoxSize size="M" count={countBoxesBySize(list, 'M')} />
              </div>
              <div className="col-span-2">
                <BoxSize size="G" count={countBoxesBySize(list, 'G')} />
              </div>
              <div className="col-span-2">
                <BoxSize size="GG" count={countBoxesBySize(list, 'GG')} />
              </div>
              <div className="col-span-2">
                <BoxSize size="XG" count={countBoxesBySize(list, 'XG')} />
              </div>
              <div className="col-span-2">
                <BoxSize size="C" count={countBoxesBySize(list, 'C')} />
              </div>
            </div>
          </div>
        </div>
        <div className="flex justify-end gap-2 w-full">
          <Button
            label="Cancelar"
            variant="outline"
            onClick={() => navigate(listPath)}
          />
          <Button
            label="Salvar"
            variant="primary"
            onClick={handleSave}
            disabled={isLoading || !list.length || validations.length > 0}
          />
        </div>
      </div>

      <ModalSetAdd
        open={openModal}
        onClose={() => setOpenModal(false)}
        modulocker={selected}
        setModulocker={setSelected}
        onAdd={handleAddModule}
      />

      <ModalSetPrint
        open={openPrintModal}
        onClose={() => setOpenPrintModal(false)}
        list={list}
        description={descriptionValue}
      />
    </>
  )
}

export { SetManager }
