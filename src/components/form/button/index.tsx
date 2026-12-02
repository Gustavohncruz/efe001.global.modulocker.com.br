import { useMemo, useState } from 'react'
import { twMerge } from 'tailwind-merge'
import { useTheme } from '@/theme'

interface Ripple {
  x: number
  y: number
  id: number
}

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  label: string
  icon?: React.ReactNode
  iconPosition?: 'left' | 'right'
  variant?: 'primary' | 'secondary' | 'outline'
  size?: 'sm' | 'md' | 'lg'
  fullWidth?: boolean
}

const Button = ({
  label,
  icon,
  iconPosition = 'left',
  variant = 'primary',
  size = 'md',
  fullWidth = false,
  className,
  disabled,
  onClick,
  type = 'button',
  ...props
}: ButtonProps) => {
  const [ripples, setRipples] = useState<Ripple[]>([])

  const { isMobile } = useTheme()

  const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    const button = e.currentTarget
    const rect = button.getBoundingClientRect()
    const x = e.clientX - rect.left
    const y = e.clientY - rect.top
    const id = Date.now()

    setRipples((prev) => [...prev, { x, y, id }])

    setTimeout(() => {
      setRipples((prev) => prev.filter((ripple) => ripple.id !== id))
    }, 600)

    onClick?.(e)
  }

  const baseStyles =
    'relative overflow-hidden rounded-md font-medium transition duration-300 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed outline-none! border-none! focus:outline-none! active:outline-none! transition-all!'

  const sizeStyles = useMemo(
    () => ({
      sm: '!py-1 px-3 h-[30px] text-sm',
      md: `${isMobile ? 'px-2' : 'px-4'} !py-[.5em] h-[38px] min-w-[110px] text-sm`,
      lg: `${isMobile ? 'px-4' : 'px-6'} !py-[.6em] h-[44px] min-w-[130px] text-base`
    }),
    [isMobile]
  )

  const variants = {
    primary: 'bg-[#FF6500]! text-white hover:bg-[#D15400]!',
    secondary: 'bg-slate-600! text-white hover:bg-slate-700!',
    outline:
      'bg-transparent! border-solid! border! border-[#FF6500]! text-[#FF6500] hover:bg-[#FF650030]!'
  }

  return (
    <button
      {...props}
      type={type}
      disabled={disabled}
      onClick={handleClick}
      className={twMerge(
        baseStyles,
        sizeStyles[size],
        variants[variant],
        fullWidth && 'w-full',
        className
      )}
    >
      {ripples.map((ripple) => (
        <span
          key={ripple.id}
          className="absolute rounded-full bg-white/30 animate-[ripple_0.6s_ease-out]"
          style={{
            left: ripple.x,
            top: ripple.y,
            transform: 'translate(-50%, -50%)'
          }}
        />
      ))}
      <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
        {icon && iconPosition === 'left' && icon}
        {label}
        {icon && iconPosition === 'right' && icon}
      </span>
    </button>
  )
}

export { Button }
