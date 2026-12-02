import { useState, useEffect, useRef, type FC } from 'react'
import { IconEye, IconEyeOff, IconKey, IconCopy } from '@tabler/icons-react'
import toast from 'react-hot-toast'
import { useTheme } from '@/theme'
import { IconButton } from './icon-button'
import { Tooltip } from './tooltip'

interface CodeValueProps {
  valueType: 'code' | 'password' | 'key' | 'copy'
  children: string
}

const SCRAMBLE_CHARS = '0123456789'
const SCRAMBLE_DURATION = 600
const SCRAMBLE_INTERVAL = 40

const CodeValue: FC<CodeValueProps> = ({ valueType, children }) => {
  const [isHidden, setIsHidden] = useState(valueType === 'password')
  const [displayText, setDisplayText] = useState(
    valueType === 'password' ? '.'.repeat(children.length) : children
  )
  const [isScrambling, setIsScrambling] = useState(false)
  const scrambleRef = useRef<ReturnType<typeof setInterval>>(null)
  const { theme } = useTheme()

  useEffect(() => {
    return () => {
      if (scrambleRef.current) clearInterval(scrambleRef.current)
    }
  }, [])

  useEffect(() => {
    if (isScrambling) return
    setDisplayText(isHidden ? '.'.repeat(children.length) : children)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [children])

  const handleToggle = () => {
    const willReveal = isHidden

    setIsHidden(!willReveal)
    setIsScrambling(true)

    const start = Date.now()

    scrambleRef.current = setInterval(() => {
      const elapsed = Date.now() - start
      const progress = Math.min(elapsed / SCRAMBLE_DURATION, 1)
      const settledCount = Math.floor(progress * children.length)

      const text = children
        .split('')
        .map((char, i) =>
          i < settledCount
            ? willReveal
              ? char
              : '.'
            : SCRAMBLE_CHARS[Math.floor(Math.random() * SCRAMBLE_CHARS.length)]
        )
        .join('')

      setDisplayText(text)

      if (progress >= 1) {
        if (scrambleRef.current) clearInterval(scrambleRef.current)
        setDisplayText(willReveal ? children : '.'.repeat(children.length))
        setIsScrambling(false)
      }
    }, SCRAMBLE_INTERVAL)
  }

  if (!children) return '-'

  return (
    <div className="flex justify-start items-center gap-2">
      <div className="font-mono">
        {isHidden && !isScrambling ? '.'.repeat(children.length) : displayText}
      </div>

      {valueType === 'key' && (
        <div className="flex">
          <IconKey size={16} color={theme.text.secondary} />
        </div>
      )}

      {valueType === 'password' && (
        <IconButton onClick={handleToggle}>
          {isHidden ? (
            <IconEye size={16} color={theme.text.secondary} />
          ) : (
            <IconEyeOff size={16} color={theme.text.secondary} />
          )}
        </IconButton>
      )}

      {valueType === 'copy' && (
        <Tooltip text="Copiar">
          <IconButton
            onClick={() => {
              navigator.clipboard.writeText(children)
              toast.success('Código copiado!')
            }}
          >
            <IconCopy size={16} color={theme.text.secondary} />
          </IconButton>
        </Tooltip>
      )}
    </div>
  )
}

export { CodeValue }
