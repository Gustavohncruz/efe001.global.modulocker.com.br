import { useEffect, useMemo, type FC } from 'react'
import { useFormik } from 'formik'
import { Input } from '@/components/form'
import { FormWrapper } from '@/components/wrappers-view'
import { useTheme } from '@/theme'
import { CommandPanel } from '../../components'
import { useServicesCommands } from '../../services'
import type { ICommandReadMessage } from '../../types'

type MessageItem = ICommandReadMessage['response']['messages'][number]

const Messages: FC<{ serialNumber: string }> = ({ serialNumber }) => {
  const { theme } = useTheme()
  const { messageRead, postMessageRead, postMessageWrite, commandsLoading } =
    useServicesCommands()

  const messages = useMemo(
    () => messageRead?.response?.messages ?? [],
    [messageRead]
  )

  const formik = useFormik<{ messages: MessageItem[] }>({
    enableReinitialize: true,
    initialValues: { messages },
    onSubmit: (values) =>
      postMessageWrite({
        serialNumber,
        messages: values.messages.map(({ type, message }) => ({
          type,
          message
        }))
      })
  })

  useEffect(() => {
    postMessageRead({ serialNumber })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [serialNumber])

  return (
    <CommandPanel title="Mensagens Configuráveis" loading={commandsLoading}>
      {!formik.values.messages.length ? (
        <div className="text-sm" style={{ color: theme.text.secondary }}>
          Nenhuma mensagem disponível.
        </div>
      ) : (
        <FormWrapper formik={formik}>
          <div className="flex flex-col gap-3">
            {formik.values.messages.map((item, i) => (
              <div
                key={`${item.type}-${i}`}
                className="grid grid-cols-1 gap-2 md:grid-cols-[30%_1fr]"
              >
                <div className="flex flex-col gap-0.5">
                  <span
                    className="text-sm font-semibold uppercase"
                    style={{ color: theme.decoration.main }}
                  >
                    {item.type}
                  </span>
                  {item.vars?.length > 0 && (
                    <span
                      className="text-xs"
                      style={{ color: theme.text.secondary }}
                    >
                      {item.vars.join(', ')}
                    </span>
                  )}
                </div>
                <Input name={`messages[${i}].message`} />
              </div>
            ))}
          </div>
        </FormWrapper>
      )}
    </CommandPanel>
  )
}

export { Messages }
