import { useRef, useState } from 'react'
import toast from 'react-hot-toast'
import { Modal, ModalContainer } from '@/components/common'
import { Label } from '@/components/form'
import { useGetContractAttachmentsService } from '../services'
import { ContractAttachmentsList } from './contract-attachments-list'
import type { IContractResponse } from '../../types'

interface ModalAttachmentsProps {
  open: boolean
  contract: IContractResponse
  onClose: () => void
  onConfirm: () => void
}

const ModalAttachments = ({
  open,
  contract,
  onClose,
  onConfirm
}: ModalAttachmentsProps) => {
  const {
    attachments,
    getAttachments,
    postAttachment,
    delAttachment,
    downloadAttachment,
    loadingAttachments
  } = useGetContractAttachmentsService(contract.id)

  const [pendingFiles, setPendingFiles] = useState<File[]>([])
  const [deleteTarget, setDeleteTarget] = useState<string | null>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  const resetInput = () => {
    setPendingFiles([])
    if (inputRef.current) inputRef.current.value = ''
  }

  const handleClose = () => {
    resetInput()
    onClose()
  }

  const handleUpload = () => {
    if (pendingFiles.length === 0) return
    toast
      .promise(
        postAttachment({ contractId: contract.id, attachments: pendingFiles }),
        {
          loading: 'Enviando...',
          success: 'Anexo(s) incluído(s) com sucesso!',
          error: 'Não foi possível enviar o(s) anexo(s).'
        }
      )
      .then(() => {
        resetInput()
        getAttachments()
        onConfirm()
      })
  }

  const handleDownload = (attachmentId: string) => {
    downloadAttachment(attachmentId).then((data) => {
      const blob = new Blob([data], { type: 'application/pdf' })
      const url = window.URL.createObjectURL(blob)
      window.open(url, '_blank')
    })
  }

  const handleDeleteConfirm = () => {
    if (!deleteTarget) return
    toast
      .promise(delAttachment(deleteTarget), {
        loading: 'Excluindo...',
        success: 'Anexo excluído com sucesso!',
        error: 'Não foi possível excluir o anexo.'
      })
      .then(() => {
        setDeleteTarget(null)
        getAttachments()
        onConfirm()
      })
  }

  return (
    <>
      <ModalContainer
        title="Anexos do Contrato"
        open={open}
        onClose={handleClose}
        onConfirm={handleUpload}
        confirmText="Enviar"
        closeText="Fechar"
        confirmDisabled={pendingFiles.length === 0}
        loading={loadingAttachments}
      >
        <div className="flex flex-col gap-4">
          <ContractAttachmentsList
            attachments={attachments}
            onDownload={handleDownload}
            onDelete={setDeleteTarget}
          />

          <div className="flex flex-col">
            <Label label="Anexar Arquivos (PDF)" />
            <input
              ref={inputRef}
              type="file"
              accept=".pdf"
              multiple
              disabled={loadingAttachments}
              onChange={(e) => setPendingFiles(Array.from(e.target.files ?? []))}
              className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm outline-none file:mr-3 file:rounded-md file:border-0 file:bg-[#FF6500] file:px-3 file:py-1 file:text-white"
            />
          </div>
        </div>
      </ModalContainer>

      <Modal
        open={Boolean(deleteTarget)}
        title="Confirmar Exclusão"
        text="Deseja realmente excluir este anexo?"
        confirmText="Excluir"
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDeleteConfirm}
        loading={loadingAttachments}
      />
    </>
  )
}

export { ModalAttachments }
