import type { FC } from 'react'
import toast from 'react-hot-toast'
import { IconCopy } from '@tabler/icons-react'
import { IconButton, Tooltip } from '@/components/common'
import { useTheme } from '@/theme'

interface CopyLinkButtonProps {
  link: string
  size?: 'sm' | 'md'
}

const CopyLinkButton: FC<CopyLinkButtonProps> = ({ link, size = 'md' }) => {
  const { theme } = useTheme()

  return (
    <Tooltip text="Copiar link" direction="top">
      <IconButton
        aria-label="Copiar o link do convite"
        onClick={() =>
          void navigator.clipboard
            .writeText(link)
            .then(() => toast.success('Link do convite copiado!'))
            .catch(() => toast.error('Não foi possível copiar o link.'))
        }
      >
        <IconCopy size={size === 'md' ? 18 : 12} color={theme.text.secondary} />
      </IconButton>
    </Tooltip>
  )
}

export { CopyLinkButton }
