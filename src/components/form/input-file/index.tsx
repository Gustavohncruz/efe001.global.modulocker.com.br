/* eslint-disable react-hooks/rules-of-hooks */

import { useContext, useRef, useState } from 'react'
import { FormikContext, useField } from 'formik'
import { IconFile, IconTrash, IconUpload } from '@tabler/icons-react'
import { twMerge } from 'tailwind-merge'
import { Label } from '../label'
import { useTheme, withAlpha } from '@/theme'

interface InputFileProps {
  /** Campo Formik espelhado (recebe o nome do arquivo) — permite validar com Yup. */
  name?: string
  label?: string
  required?: boolean
  /** Filtro do seletor nativo, ex.: `.zip`, `video/mp4`. */
  accept?: string
  /** Limite de tamanho; acima dele o arquivo é recusado no próprio campo. */
  maxSizeMb?: number
  /** Texto de apoio abaixo da área de soltura. */
  hint?: string
  disabled?: boolean
  file?: File | null
  onFile?: (file: File | null) => void
  /** Liga a seleção de vários arquivos; use com `files`/`onFiles` no lugar de `file`/`onFile`. */
  multiple?: boolean
  files?: File[]
  onFiles?: (files: File[]) => void
  error?: string
}

const formatSize = (bytes: number) => {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

// O objeto File não vive no estado do Formik (não é serializável e o reset o
// perderia): quem guarda é o pai, via `file`/`onFile`. Quando `name` é passado,
// espelhamos só o nome no Formik para o schema conseguir exigir o anexo.
function useOptionalField(name?: string) {
  const formik = useContext(FormikContext)
  if (formik && name) return useField(name)
  return null
}

const InputFile = ({
  name,
  label,
  required,
  accept,
  maxSizeMb,
  hint,
  disabled,
  file,
  onFile,
  multiple = false,
  files,
  onFiles,
  error
}: InputFileProps) => {
  const { theme } = useTheme()
  const inputRef = useRef<HTMLInputElement>(null)
  const [dragging, setDragging] = useState(false)
  const [sizeError, setSizeError] = useState<string>()

  const fieldResult = useOptionalField(name)
  const helpers = fieldResult?.[2]
  const meta = fieldResult?.[1]

  const message = error ?? sizeError ?? (meta?.touched ? meta.error : undefined)

  const selectedFiles = multiple ? (files ?? []) : file ? [file] : []

  const exceedsLimit = (candidate: File) =>
    Boolean(maxSizeMb && candidate.size > maxSizeMb * 1024 * 1024)

  const commit = (next: File[]) => {
    setSizeError(undefined)
    if (multiple) {
      onFiles?.(next)
      helpers?.setValue(next.map(({ name: fileName }) => fileName).join(', '))
    } else {
      onFile?.(next[0] ?? null)
      helpers?.setValue(next[0]?.name ?? '')
    }
    helpers?.setTouched(true, false)
  }

  const select = (incoming: File[]) => {
    if (incoming.some(exceedsLimit)) {
      setSizeError(`O arquivo excede o limite de ${maxSizeMb} MB`)
      return
    }

    commit(multiple ? [...selectedFiles, ...incoming] : incoming.slice(0, 1))
  }

  const remove = (target: File) => {
    commit(selectedFiles.filter((item) => item !== target))
    if (inputRef.current) inputRef.current.value = ''
  }

  const borderColor = message
    ? theme.text.error
    : dragging
      ? theme.decoration.main
      : theme.border.secondary

  return (
    <div className="flex flex-col">
      {label && <Label label={label} required={required} />}

      <input
        ref={inputRef}
        type="file"
        accept={accept}
        multiple={multiple}
        disabled={disabled}
        className="hidden"
        onChange={(event) => select(Array.from(event.target.files ?? []))}
      />

      {selectedFiles.length > 0 && (
        <div className="mb-2 flex flex-col gap-2">
          {selectedFiles.map((selected) => (
            <div
              key={`${selected.name}-${selected.size}-${selected.lastModified}`}
              className={twMerge(
                'flex items-center gap-3 rounded-xl border p-3',
                disabled && 'bg-slate-100 border-slate-200 text-slate-400',
              )}
              style={{
                borderColor: disabled ? undefined : borderColor,
                backgroundColor: disabled ? undefined : theme.background.primary,
              }}
            >
              <IconFile
                size={20}
                style={{ color: disabled ? undefined : theme.decoration.main }}
              />
              <div className="flex min-w-0 flex-col">
                <span
                  className="truncate text-sm font-semibold"
                  style={{ color: disabled ? undefined : theme.text.primary }}
                >
                  {selected.name}
                </span>
                <span
                  className="text-xs"
                  style={{ color: disabled ? undefined : theme.text.opacity }}
                >
                  {formatSize(selected.size)}
                </span>
              </div>
              <button
                type="button"
                onClick={() => remove(selected)}
                disabled={disabled}
                aria-label={`Remover ${selected.name}`}
                className="ml-auto cursor-pointer rounded-lg p-1.5 transition-colors disabled:cursor-not-allowed disabled:text-slate-400"
                style={{ color: disabled ? undefined : theme.text.opacity }}
              >
                <IconTrash size={18} />
              </button>
            </div>
          ))}
        </div>
      )}

      {(multiple || selectedFiles.length === 0) && (
        <button
          type="button"
          disabled={disabled}
          onClick={() => inputRef.current?.click()}
          onDragOver={(event) => {
            event.preventDefault()
            setDragging(true)
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={(event) => {
            event.preventDefault()
            setDragging(false)
            select(Array.from(event.dataTransfer.files ?? []))
          }}
          className={twMerge(
            'flex cursor-pointer flex-col items-center gap-1 rounded-xl border border-dashed p-6 text-center transition-colors',
            'disabled:cursor-not-allowed disabled:bg-slate-100 disabled:border-slate-200 disabled:text-slate-400',
          )}
          style={{
            borderColor: disabled ? undefined : borderColor,
            backgroundColor: disabled
              ? undefined
              : dragging
                ? withAlpha(theme.decoration.main, 0.08)
                : theme.background.primary,
          }}
        >
          <IconUpload
            size={22}
            style={{ color: disabled ? undefined : theme.decoration.main }}
          />
          <span
            className="text-sm font-medium"
            style={{ color: disabled ? undefined : theme.text.primary }}
          >
            {multiple
              ? 'Clique para escolher ou arraste os arquivos aqui'
              : 'Clique para escolher ou arraste o arquivo aqui'}
          </span>
          {hint && (
            <span
              className="text-xs"
              style={{ color: disabled ? undefined : theme.text.opacity }}
            >
              {hint}
            </span>
          )}
        </button>
      )}

      {message && (
        <span className="mt-1 text-xs" style={{ color: theme.text.error }}>
          {message}
        </span>
      )}
    </div>
  )
}

export { InputFile }
