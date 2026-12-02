import { useEffect, useMemo, useRef, type FC } from 'react'
import { BuilderLocker, ModalContainer } from '@/components/common'
import type { Box } from '../../types'
import { getModuleStartKeys } from '../transformers'

interface ModalSetPrintProps {
  open: boolean
  onClose: () => void
  list: Box[][]
  description: string
}

const A4_LANDSCAPE_PRINTABLE_WIDTH_PX = 1075
const A4_LANDSCAPE_PRINTABLE_HEIGHT_PX = 730

const ModalSetPrint: FC<ModalSetPrintProps> = ({
  open,
  onClose,
  list,
  description
}) => {
  const moduleStartKeys = useMemo(() => getModuleStartKeys(list), [list])
  const contentRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    const cleanup = () => {
      document.documentElement.style.removeProperty('--print-scale')
    }
    window.addEventListener('afterprint', cleanup)
    return () => {
      window.removeEventListener('afterprint', cleanup)
      cleanup()
    }
  }, [open])

  const handlePrint = () => {
    const el = contentRef.current
    if (!el) {
      window.print()
      return
    }
    const { scrollWidth, scrollHeight } = el
    const scaleW = A4_LANDSCAPE_PRINTABLE_WIDTH_PX / scrollWidth
    const scaleH = A4_LANDSCAPE_PRINTABLE_HEIGHT_PX / scrollHeight
    const scale = Math.min(scaleW, scaleH) * 0.98
    document.documentElement.style.setProperty('--print-scale', String(scale))
    requestAnimationFrame(() => window.print())
  }

  return (
    <ModalContainer
      title="Imprimir Set"
      open={open}
      onClose={onClose}
      onConfirm={handlePrint}
      confirmText="Imprimir"
      closeText="Fechar"
      size="noSize"
    >
      <div className="flex justify-center print-area">
        <div
          ref={contentRef}
          className="print-scale flex flex-col items-center gap-4 bg-white text-black p-4 rounded"
          style={{ color: '#000' }}
        >
          <div
            className="text-xs text-center max-w-4xl"
            style={{ color: '#000' }}
          >
            {description}
          </div>
          <div className="flex justify-center items-start">
            {list.map((boxes, idx) => (
              <div
                className="border border-gray-400 rounded-xl overflow-hidden"
                key={idx}
              >
                <BuilderLocker
                  data={boxes}
                  size="print"
                  startKey={moduleStartKeys[idx]}
                />
              </div>
            ))}
          </div>
        </div>
      </div>
    </ModalContainer>
  )
}

export { ModalSetPrint }
