import { useTheme } from '@/theme'

interface SkeletonCardProps {
  mode?:
    | 'card'
    | 'keyvalue'
    | 'chart'
    | 'table'
    | 'object'
    | 'list'
    | 'section'
    | 'stat'
    | 'accordion'
  lineCount?: number
  columnCount?: number
  /** Só no mode `section`: quantos botões desenhar no cabeçalho. */
  actionCount?: number
}

const SkeletonCard = ({
  mode = 'card',
  lineCount = 2,
  columnCount = 4,
  actionCount = 1
}: SkeletonCardProps) => {
  const { theme } = useTheme()

  if (mode === 'section') {
    const block = theme.border.secondary

    return (
      <div
        className="animate-pulse rounded-xl border p-4"
        style={{
          borderColor: theme.border.secondary,
          backgroundColor: theme.background.secondary
        }}
      >
        {/* Cabeçalho: ícone + título + botões de ação */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <div
              className="h-5 w-5 rounded"
              style={{ backgroundColor: block }}
            />
            <div
              className="h-4 w-32 rounded"
              style={{ backgroundColor: block }}
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {Array.from({ length: actionCount }).map((_, i) => (
              <div
                key={i}
                className="h-9 w-36 rounded-md"
                style={{ backgroundColor: block }}
              />
            ))}
          </div>
        </div>

        <div
          className="my-3 h-px w-full"
          style={{ backgroundColor: theme.border.secondary }}
        />

        {/* Grid de campos + um bloco em linha cheia (descrição) */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: columnCount }).map((_, i) => (
            <div
              key={i}
              className="rounded-xl border p-3"
              style={{
                borderColor: theme.border.secondary,
                backgroundColor: theme.background.primary
              }}
            >
              <div
                className="h-2.5 w-16 rounded"
                style={{ backgroundColor: block }}
              />
              <div
                className="mt-2 h-3.5 rounded"
                style={{
                  backgroundColor: block,
                  opacity: 0.6,
                  width: `${50 + ((i * 17) % 40)}%`
                }}
              />
            </div>
          ))}

          <div
            className="rounded-xl border p-3 sm:col-span-2 lg:col-span-4"
            style={{
              borderColor: theme.border.secondary,
              backgroundColor: theme.background.primary
            }}
          >
            <div
              className="h-2.5 w-20 rounded"
              style={{ backgroundColor: block }}
            />
            <div
              className="mt-2 h-3.5 w-3/4 rounded"
              style={{ backgroundColor: block, opacity: 0.6 }}
            />
          </div>
        </div>
      </div>
    )
  }

  if (mode === 'stat') {
    const block = theme.border.secondary

    return (
      <div
        className="flex min-w-[150px] flex-1 animate-pulse flex-col gap-2 rounded-xl border p-4"
        style={{
          backgroundColor: theme.background.primary,
          borderColor: theme.border.secondary
        }}
      >
        <div className="flex items-center gap-2">
          <div className="h-5 w-5 rounded" style={{ backgroundColor: block }} />
          <div
            className="h-3 w-24 rounded"
            style={{ backgroundColor: block }}
          />
        </div>
        <div className="h-8 w-16 rounded" style={{ backgroundColor: block }} />
      </div>
    )
  }

  if (mode === 'accordion') {
    const block = theme.border.secondary

    return (
      <div className="flex w-full animate-pulse items-center gap-4 py-1">
        <div
          className="h-10 w-10 shrink-0 rounded-xl"
          style={{ backgroundColor: block }}
        />

        <div className="flex min-w-[180px] flex-1 flex-col gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <div
              className="h-3 w-4 rounded"
              style={{ backgroundColor: block }}
            />
            <div
              className="h-3.5 w-40 rounded"
              style={{ backgroundColor: block }}
            />
            <div
              className="h-5 w-24 rounded-full"
              style={{ backgroundColor: block }}
            />
          </div>

          <div className="flex items-center gap-3">
            <div
              className="h-[7px] flex-1 rounded-full"
              style={{ backgroundColor: block, opacity: 0.6 }}
            />
            <div
              className="h-3 w-10 rounded"
              style={{ backgroundColor: block }}
            />
          </div>

          <div
            className="h-2.5 w-48 rounded"
            style={{ backgroundColor: block, opacity: 0.5 }}
          />
        </div>

        <div
          className="h-4 w-4 shrink-0 rounded"
          style={{ backgroundColor: block }}
        />
      </div>
    )
  }

  if (mode === 'keyvalue') {
    const rowBg = (index: number) =>
      index % 2 === 0 ? theme.background.secondary : theme.background.primary

    return (
      <div
        className="animate-pulse overflow-hidden rounded-lg border"
        style={{ borderColor: theme.border.secondary }}
      >
        {/* Header */}
        <div
          className="flex items-center justify-between px-4 py-2"
          style={{ backgroundColor: theme.background.primary }}
        >
          <div
            className="h-3 w-20 rounded"
            style={{ backgroundColor: theme.border.secondary }}
          />
          <div
            className="ml-auto h-3 w-14 rounded"
            style={{ backgroundColor: theme.border.secondary }}
          />
        </div>

        {/* Rows */}
        {Array.from({ length: lineCount }).map((_, i) => (
          <div
            key={i}
            className="flex items-center px-4 py-3"
            style={{ backgroundColor: rowBg(i) }}
          >
            <div className="flex w-1/2 flex-col gap-1">
              <div
                className="h-3 rounded"
                style={{
                  backgroundColor: theme.border.secondary,
                  width: `${30 + ((i * 17) % 25)}%`
                }}
              />
              <div
                className="h-2.5 rounded"
                style={{
                  backgroundColor: theme.border.secondary,
                  opacity: 0.5,
                  width: `${40 + ((i * 13) % 30)}%`
                }}
              />
            </div>
            <div className="flex w-1/2 justify-end">
              <div
                className="h-8 rounded-md border"
                style={{
                  borderColor: theme.border.secondary,
                  backgroundColor: theme.background.secondary,
                  width: `${40 + ((i * 19) % 35)}%`
                }}
              />
            </div>
          </div>
        ))}
      </div>
    )
  }

  if (mode === 'table') {
    const rowBg = (index: number) =>
      index % 2 === 0 ? theme.background.secondary : theme.background.primary

    return (
      <div
        className="animate-pulse overflow-hidden rounded-lg border"
        style={{ borderColor: theme.border.secondary }}
      >
        {/* Header */}
        <div
          className="flex items-center gap-4 px-4 py-3"
          style={{ backgroundColor: theme.background.primary }}
        >
          {Array.from({ length: columnCount }).map((_, i) => (
            <div
              key={i}
              className="h-3 flex-1 rounded"
              style={{ backgroundColor: theme.border.secondary }}
            />
          ))}
        </div>

        {/* Rows */}
        {Array.from({ length: lineCount }).map((_, i) => (
          <div
            key={i}
            className="flex items-center gap-4 px-4 py-3"
            style={{ backgroundColor: rowBg(i) }}
          >
            {Array.from({ length: columnCount }).map((_, j) => (
              <div
                key={j}
                className="h-3 flex-1 rounded"
                style={{
                  backgroundColor: theme.border.secondary,
                  opacity: 0.6
                }}
              />
            ))}
          </div>
        ))}
      </div>
    )
  }

  if (mode === 'object') {
    const indents = [0, 1, 2, 2, 2, 1, 2, 2, 1, 0]
    const widths = [15, 45, 55, 40, 60, 30, 50, 35, 25, 10]

    return (
      <pre
        className="animate-pulse overflow-hidden rounded-lg border p-4"
        style={{
          backgroundColor: theme.background.secondary,
          borderColor: theme.border.secondary
        }}
      >
        {Array.from({ length: lineCount }).map((_, i) => (
          <div
            key={i}
            className="flex items-center py-1"
            style={{ paddingLeft: `${indents[i % indents.length] * 20}px` }}
          >
            <div
              className="h-3 rounded"
              style={{
                backgroundColor: theme.border.secondary,
                opacity: 0.5 + (i % 3) * 0.15,
                width: `${widths[i % widths.length]}%`
              }}
            />
          </div>
        ))}
      </pre>
    )
  }

  if (mode === 'list') {
    const widths = [70, 55, 80, 45, 65, 50, 75, 60, 40, 70]

    return (
      <div
        className="h-full animate-pulse rounded-xl border p-4 shadow-sm"
        style={{
          backgroundColor: theme.background.primary,
          borderColor: theme.border.secondary
        }}
      >
        <div
          className="mb-3 h-4 w-24 rounded"
          style={{ backgroundColor: theme.border.secondary }}
        />
        <div className="grid grid-cols-1 gap-2 md:grid-cols-2">
          {Array.from({ length: lineCount }).map((_, i) => (
            <div key={i} className="flex items-center gap-2 py-1">
              <div
                className="h-4 w-4 rounded border"
                style={{
                  borderColor: theme.border.secondary,
                  backgroundColor: theme.background.secondary
                }}
              />
              <div
                className="h-3 rounded"
                style={{
                  backgroundColor: theme.border.secondary,
                  opacity: 0.6,
                  width: `${widths[i % widths.length]}%`
                }}
              />
            </div>
          ))}
        </div>
      </div>
    )
  }

  if (mode === 'chart') {
    return (
      <div
        className="animate-pulse rounded-lg border p-4"
        style={{
          backgroundColor: theme.background.secondary,
          borderColor: theme.border.secondary
        }}
      >
        {/* Title */}
        <div className="mb-4 flex justify-center">
          <div
            className="h-4 w-24 rounded"
            style={{ backgroundColor: theme.border.secondary }}
          />
        </div>

        {/* Y-axis + chart area */}
        <div className="flex gap-2" style={{ height: 180 }}>
          {/* Y-axis labels */}
          <div className="flex flex-col justify-between py-1">
            {Array.from({ length: 4 }).map((_, i) => (
              <div
                key={i}
                className="h-2.5 w-8 rounded"
                style={{
                  backgroundColor: theme.border.secondary,
                  opacity: 0.6
                }}
              />
            ))}
          </div>

          {/* Chart area with fake line */}
          <div
            className="relative flex-1 rounded"
            style={{ backgroundColor: theme.background.primary }}
          >
            <svg
              className="absolute inset-0 h-full w-full"
              preserveAspectRatio="none"
              viewBox="0 0 200 100"
            >
              <path
                d="M0,70 Q20,60 40,65 T80,50 T120,55 T160,40 T200,45"
                fill="none"
                stroke={theme.border.secondary}
                strokeWidth="2"
                opacity={0.5}
              />
              <path
                d="M0,70 Q20,60 40,65 T80,50 T120,55 T160,40 T200,45 L200,100 L0,100 Z"
                fill={theme.border.secondary}
                opacity={0.1}
              />
            </svg>
          </div>
        </div>

        {/* X-axis labels */}
        <div className="mt-2 ml-10 flex justify-between">
          {Array.from({ length: 6 }).map((_, i) => (
            <div
              key={i}
              className="h-2 rounded"
              style={{
                backgroundColor: theme.border.secondary,
                opacity: 0.5,
                width: `${10 + ((i * 7) % 5)}%`
              }}
            />
          ))}
        </div>
      </div>
    )
  }

  return (
    <div
      className="animate-pulse rounded-xl border p-4 shadow-sm"
      style={{
        backgroundColor: theme.background.primary,
        borderColor: theme.border.secondary
      }}
    >
      {/* <div className="mb-4 flex items-center gap-3">
        <div
          className="h-10 w-10 rounded-lg"
          style={{ backgroundColor: theme.border.secondary }}
        />
        <div className="flex-1 space-y-2">
          <div
            className="h-4 w-1/3 rounded"
            style={{ backgroundColor: theme.border.secondary }}
          />
          <div
            className="h-3 w-1/4 rounded"
            style={{ backgroundColor: theme.border.secondary }}
          />
        </div>
        <div
          className="h-6 w-20 rounded-full"
          style={{ backgroundColor: theme.border.secondary }}
        />
      </div> */}
      <div className="mb-4 grid grid-cols-2 gap-4">
        {Array.from({ length: lineCount }).map((_, i) => (
          <div key={i} className="space-y-1">
            <div
              className="h-3 w-16 rounded"
              style={{ backgroundColor: theme.border.secondary }}
            />
            <div
              className="h-4 w-28 rounded"
              style={{ backgroundColor: theme.border.secondary }}
            />
          </div>
        ))}
      </div>
      <div className="space-y-2">
        <div
          className="h-3 w-1/3 rounded"
          style={{ backgroundColor: theme.border.secondary }}
        />
        <div
          className="h-3 w-2/3 rounded"
          style={{ backgroundColor: theme.border.secondary }}
        />
      </div>
    </div>
  )
}

export { SkeletonCard }
