import { useMemo, useRef, useState } from 'react'
import toast from 'react-hot-toast'
import { Modal, ModalContainer } from '@/components/common'
import { useTheme } from '@/theme'
import type { IPaymentReaderData } from '../../types'
import { useModulockerPayments } from '../services'

const CODE_LENGTH = 9

interface ModalPaymentReaderProps {
  open: boolean
  onClose: () => void
  onConfirm: () => void
  mlId: string
  ownerId: string
  name: string
  readerData?: IPaymentReaderData
}

const ModalPaymentReader = ({
  open,
  onClose,
  onConfirm,
  mlId,
  ownerId,
  name,
  readerData
}: ModalPaymentReaderProps) => {
  const { theme } = useTheme()
  const [code, setCode] = useState<string[]>(Array(CODE_LENGTH).fill(''))
  const [confirmUnlink, setConfirmUnlink] = useState(false)
  const inputsRef = useRef<Array<HTMLInputElement | null>>([])

  const {
    postPaymentReader,
    loadingPostReader,
    deletePaymentReader,
    loadingDeleteReader
  } = useModulockerPayments()

  const hasReader = Boolean(readerData?.id)
  const loading = loadingPostReader || loadingDeleteReader

  const resetCode = () => {
    setCode(Array(CODE_LENGTH).fill(''))
    inputsRef.current = Array(CODE_LENGTH).fill(null)
  }

  const handleClose = () => {
    resetCode()
    onClose()
  }

  const handleInputChange = (idx: number) => (value: string) => {
    let val = value.replace(/[^0-9a-zA-Z]/g, '').slice(0, 1)
    if (val.length === 1 && /[a-zA-Z]/.test(val)) val = val.toUpperCase()
    setCode((prev) => {
      const next = [...prev]
      next[idx] = val
      return next
    })
    if (val && idx < CODE_LENGTH - 1) inputsRef.current[idx + 1]?.focus()
  }

  const handleKeyDown =
    (idx: number) => (e: React.KeyboardEvent<HTMLInputElement>) => {
      if (e.key === 'Backspace' && !code[idx] && idx > 0) {
        inputsRef.current[idx - 1]?.focus()
      }
    }

  const handlePaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    const pasted = e.clipboardData
      .getData('Text')
      .replace(/[^0-9a-zA-Z]/g, '')
      .toUpperCase()
    if (pasted.length > 1) {
      e.preventDefault()
      const arr = pasted.slice(0, CODE_LENGTH).split('')
      setCode(arr.concat(Array(CODE_LENGTH - arr.length).fill('')))
      const nextIdx = arr.length < CODE_LENGTH ? arr.length : CODE_LENGTH - 1
      setTimeout(() => inputsRef.current[nextIdx]?.focus(), 0)
    }
  }

  const confirmDisabled = useMemo(() => {
    if (hasReader) return false
    return (
      !mlId || !name || code.filter((c) => c !== '').length < CODE_LENGTH
    )
  }, [hasReader, mlId, name, code])

  const handleUnlink = () => {
    toast
      .promise(deletePaymentReader(mlId), {
        loading: 'Desvinculando leitora...',
        success: 'Leitora desvinculada com sucesso!',
        error: 'Falha ao desvincular a leitora.'
      })
      .then(() => {
        setConfirmUnlink(false)
        handleClose()
        onConfirm()
      })
  }

  const handleSubmit = () => {
    if (hasReader) {
      setConfirmUnlink(true)
      return
    }
    toast
      .promise(
        postPaymentReader({ mlId, pairingCode: code.join(''), name, ownerId }),
        {
          loading: 'Vinculando leitora...',
          success: 'Leitora vinculada com sucesso!',
          error: 'Falha ao vincular a leitora.'
        }
      )
      .then(() => {
        handleClose()
        onConfirm()
      })
  }

  return (
    <>
      <ModalContainer
        title={`Leitora de Pagamento - ${name}`}
        open={open}
        onClose={handleClose}
        onConfirm={handleSubmit}
        confirmText={hasReader ? 'Desvincular Leitora' : 'Enviar'}
        confirmDisabled={confirmDisabled}
        loading={loading}
      >
        {hasReader ? (
          <div className="flex flex-col gap-2">
            <ReaderRow label="Identificador">
              {readerData?.device?.identifier ?? '-'}
            </ReaderRow>
            <ReaderRow label="Modelo">
              {readerData?.device?.model ?? '-'}
            </ReaderRow>
          </div>
        ) : (
          <div className="flex flex-col gap-2">
            <span
              className="text-sm font-medium"
              style={{ color: theme.text.primary }}
            >
              Código de pareamento
            </span>
            <div className="flex justify-center gap-1.5 my-4">
              {Array.from({ length: CODE_LENGTH }).map((_, idx) => (
                <input
                  key={idx}
                  ref={(el) => {
                    inputsRef.current[idx] = el
                  }}
                  value={code[idx]}
                  maxLength={1}
                  onChange={(e) => handleInputChange(idx)(e.target.value)}
                  onKeyDown={handleKeyDown(idx)}
                  onPaste={handlePaste}
                  className="w-10 h-12 rounded-md border text-center text-lg outline-none transition-colors border-slate-300 focus:border-[#FF6500] focus:ring-1 focus:ring-[#FF6500]"
                  style={{
                    backgroundColor: theme.background.primary,
                    color: theme.text.primary
                  }}
                />
              ))}
            </div>
          </div>
        )}
      </ModalContainer>

      <Modal
        title="Desvincular Leitora"
        text="A leitora de pagamento será desvinculada do Modulocker. Deseja continuar?"
        open={confirmUnlink}
        onClose={() => setConfirmUnlink(false)}
        onConfirm={handleUnlink}
        confirmText="Confirmar"
        loading={loadingDeleteReader}
      />
    </>
  )
}

const ReaderRow = ({
  label,
  children
}: {
  label: string
  children: React.ReactNode
}) => {
  const { theme } = useTheme()
  return (
    <div className="flex gap-2 text-sm">
      <span className="font-semibold" style={{ color: theme.text.primary }}>
        {label.toUpperCase()}:
      </span>
      <span style={{ color: theme.text.primary }}>{children}</span>
    </div>
  )
}

export { ModalPaymentReader }
