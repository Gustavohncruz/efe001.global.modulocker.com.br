import classNames from 'classnames'
import type { FC, HTMLAttributes, ReactNode } from 'react'

type Size = 'sm' | 'md' | 'lg' | 'xl' | 'print'

interface ModulockerContainerProps extends HTMLAttributes<HTMLDivElement> {
  size: Size
  children?: ReactNode
}

interface GridContainerProps {
  size: Size
  children?: ReactNode
}

interface GridCellProps extends HTMLAttributes<HTMLDivElement> {
  active: boolean
  size: Size
  children?: ReactNode
}

export const BuilderViewComponents = () => {
  const ModulockerSize = {
    sm: {
      width: '28px',
      height: '6px',
      gap: '1px',
      container: '1px',
      boxNumbers: '4px',
      borderRadius: '1px'
    },
    md: {
      width: '90px',
      height: '23px',
      gap: '1px',
      container: '2px',
      boxNumbers: '9px',
      borderRadius: '1px'
    },
    lg: {
      width: '120px',
      height: '30px',
      gap: '1px',
      container: '5px',
      boxNumbers: '11px',
      borderRadius: '1px'
    },
    xl: {
      width: '200px',
      height: '48px',
      gap: '3px',
      container: '9px',
      boxNumbers: '14px',
      borderRadius: '3px'
    },
    print: {
      width: '95px',
      height: '23px',
      gap: '6px',
      container: '6px',
      boxNumbers: '10px',
      borderRadius: '3px'
    }
  }

  const Modulocker: FC<ModulockerContainerProps> = ({
    size,
    children,
    className,
    style,
    ...rest
  }) => (
    <div
      className={classNames('flex rounded-sm overflow-hidden', className)}
      style={{
        padding: ModulockerSize[size].container,
        background:
          'linear-gradient(to bottom, rgba(255,255,255,0.15) 0%, rgba(0,0,0,0.35) 100%), radial-gradient(at top center, rgba(255,255,255,0.30) 0%, rgba(0,0,0,0.40) 120%) #989898',
        ...style
      }}
      {...rest}
    >
      {children}
    </div>
  )

  const GridContainer: FC<GridContainerProps> = ({ size, children }) => (
    <div
      className="grid grid-flow-col"
      style={{
        gridGap: ModulockerSize[size].gap,
        gridTemplateColumns: `repeat(2, ${ModulockerSize[size].width})`,
        gridTemplateRows: `repeat(14, ${ModulockerSize[size].height})`
      }}
    >
      {children}
    </div>
  )

  const GridItem: FC<GridCellProps> = ({
    active,
    size,
    children,
    className,
    style,
    ...rest
  }) => (
    <div
      className={classNames(
        'p-[3px] text-[#FFFFFF90] bg-[#00000015]',
        {
          'border-2 border-[#FC8803]': active,
          'border border-[#606060]': !active
        },
        className
      )}
      style={{ borderRadius: ModulockerSize[size].borderRadius, ...style }}
      {...rest}
    >
      {children}
    </div>
  )

  const GridControl: FC<GridCellProps> = ({
    active,
    size,
    children,
    className,
    style,
    ...rest
  }) => (
    <div
      className={classNames(
        'flex items-center justify-center p-[3px] text-[#FFFFFF90]',
        {
          'border-2 border-[#FC8803]': active,
          'border border-[#60606090]': !active
        },
        className
      )}
      style={{
        borderRadius: ModulockerSize[size].borderRadius,
        background:
          'rgb(69,69,69) linear-gradient(180deg, rgba(69,69,69,1) 30%, rgba(102,102,102,1) 56%, rgba(122,122,122,1) 90%)',
        ...style
      }}
      {...rest}
    >
      {children}
    </div>
  )

  const GridNull: FC<GridCellProps> = ({
    active,
    size,
    children,
    className,
    style,
    ...rest
  }) => (
    <div
      className={classNames(
        'bg-black text-white',
        {
          'border-2 border-[#FC8803]': active,
          'border border-[#60606090]': !active
        },
        className
      )}
      style={{ borderRadius: ModulockerSize[size].borderRadius, ...style }}
      {...rest}
    >
      {children}
    </div>
  )

  return {
    Modulocker,
    GridContainer,
    GridItem,
    GridControl,
    GridNull,
    ModulockerSize
  }
}

export type { Size }
