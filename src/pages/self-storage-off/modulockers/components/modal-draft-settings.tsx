import { useMemo } from 'react'
import { Formik, Form } from 'formik'
import toast from 'react-hot-toast'
import { EmptyState, ModalContainer } from '@/components/common'
import { Input } from '@/components/form'
import { useServicesGvOffModulockerActions } from '../services'
import type { IGvOffDraftSetting } from '../../types'

interface ModalDraftSettingsProps {
  open: boolean
  onClose: () => void
  data?: IGvOffDraftSetting
}

const ModalDraftSettings = ({
  open,
  onClose,
  data
}: ModalDraftSettingsProps) => {
  const { putGvOffDraftSettings, savingDraftSettings } =
    useServicesGvOffModulockerActions()

  const settings = useMemo(
    () => Object.entries(data?.setting ?? {}),
    [data]
  )

  const initialValues = useMemo(
    () =>
      settings.reduce<Record<string, string | number>>((acc, [key, value]) => {
        acc[key] = value
        return acc
      }, {}),
    [settings]
  )

  return (
    <Formik
      enableReinitialize
      initialValues={initialValues}
      onSubmit={(values) => {
        toast.promise(
          putGvOffDraftSettings({
            id: data?.id ?? '',
            code: data?.code ?? '',
            setting: values
          }),
          {
            loading: 'Salvando...',
            success: 'Draft Settings atualizado com sucesso!',
            error: 'Falha ao atualizar o Draft Settings'
          }
        )
        onClose()
      }}
    >
      {({ submitForm }) => (
        <ModalContainer
          title="Draft Settings"
          open={open}
          onClose={onClose}
          onConfirm={settings.length ? submitForm : undefined}
          confirmText="Salvar"
          loading={savingDraftSettings}
          size="lg"
        >
          {settings.length ? (
            <Form className="grid grid-cols-12 gap-4">
              {settings.map(([key, value]) => (
                <div key={key} className="col-span-12 md:col-span-6">
                  <Input
                    name={key}
                    label={key}
                    type={typeof value === 'number' ? 'number' : 'text'}
                  />
                </div>
              ))}
            </Form>
          ) : (
            <EmptyState message="Nenhuma configuração disponível para este modulocker." />
          )}
        </ModalContainer>
      )}
    </Formik>
  )
}

export { ModalDraftSettings }
