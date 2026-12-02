import type { FC, HTMLAttributes } from 'react'

interface IconButtonProps extends HTMLAttributes<HTMLDivElement> {
  children?: React.ReactNode
  /** Use quando a ação depende de algo ainda indisponível (dado carregando, seleção vazia). */
  disabled?: boolean
}

const IconButton: FC<IconButtonProps> = ({
  children,
  onClick,
  disabled = false,
  ...rest
}) => {
  return (
    <div
      role="button"
      tabIndex={disabled ? -1 : 0}
      aria-disabled={disabled}
      onClick={disabled ? undefined : onClick}
      onKeyDown={(e) => {
        if (disabled) return
        if (e.key === 'Enter' || e.key === ' ') onClick?.(e as never)
      }}
      className={`inline-flex items-center justify-center rounded-full p-2 transition-colors focus-visible:outline-0 ${
        disabled
          ? 'cursor-not-allowed opacity-40'
          : 'cursor-pointer bg-black/5 hover:bg-black/25 active:bg-black/40'
      }`}
      {...rest}
    >
      {children}
    </div>
  )
}

export { IconButton }
