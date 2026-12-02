import { useEffect, useState, type FC } from 'react'
import toast from 'react-hot-toast'
import { Button, Checkbox } from '@/components/form'
import { useTheme } from '@/theme'
import { CommandPanel } from '../../components'
import { useServicesCommands } from '../../services'

const LogTags: FC<{ serialNumber: string }> = ({ serialNumber }) => {
  const { theme } = useTheme()
  const {
    listLogTagsData,
    postListLogTags,
    postEnableLogTags,
    commandsLoading
  } = useServicesCommands()

  const [tags, setTags] = useState<{ label: string; value: boolean }[]>([])

  useEffect(() => {
    const available = listLogTagsData?.response?.available ?? []
    const enabled = listLogTagsData?.response?.enabled ?? []
    setTags(
      available.map((label) => ({ label, value: enabled.includes(label) }))
    )
  }, [listLogTagsData])

  const handleToggleTag = (label: string) =>
    setTags((current) =>
      current.map((tag) =>
        tag.label === label ? { ...tag, value: !tag.value } : tag
      )
    )

  const handleSubmitChanges = () => {
    postEnableLogTags({
      serialNumber,
      enabled: tags.filter((tag) => tag.value).map((tag) => tag.label)
    }).then(() => toast.success('Log de tags atualizados com sucesso!'))
  }

  useEffect(() => {
    postListLogTags({ serialNumber })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [serialNumber])

  return (
    <CommandPanel
      title="Log Tags"
      loading={commandsLoading}
      onAction={() => postListLogTags({ serialNumber })}
    >
      <div className="flex w-full flex-col gap-4">
        {tags.length === 0 ? (
          <div
            className="py-4 text-center text-sm font-semibold"
            style={{ color: theme.text.secondary }}
          >
            Nenhuma tag disponível para este dispositivo.
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-3 md:grid-cols-4">
            {tags.map(({ label, value }) => (
              <div
                key={label}
                className="rounded-lg border px-4 py-3"
                style={{ borderColor: theme.border.secondary }}
              >
                <Checkbox
                  checked={value}
                  onCheck={() => handleToggleTag(label)}
                  label={label.toUpperCase()}
                />
              </div>
            ))}
          </div>
        )}
        <div className="flex justify-end">
          <Button
            label="Salvar"
            variant="primary"
            onClick={handleSubmitChanges}
          />
        </div>
      </div>
    </CommandPanel>
  )
}

export { LogTags }
