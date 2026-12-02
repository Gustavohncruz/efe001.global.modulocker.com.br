import { useLayoutEffect, useRef, useState } from 'react'

const MOVE_MS = 250
const FADE_MS = 150
const COLLAPSE_MS = 200

type LeavingPhase = 'fade' | 'collapse'

interface LeavingRow<T> {
  key: string
  row: T
  index: number
  phase: LeavingPhase
  height?: number
}

export interface MotionRow<T> {
  key: string
  row: T
  index: number
  leaving?: LeavingPhase
  height?: number
}

const motionAllowed = () =>
  typeof window !== 'undefined' &&
  typeof Element !== 'undefined' &&
  typeof Element.prototype.animate === 'function' &&
  !window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

/**
 * @param enabled liga a animação; desligada, devolve as linhas como vieram
 * @returns `displayRows` inclui as linhas que estão saindo, marcadas em `leaving`
 * (`collapse` deve ser renderizada como `<tr>` vazio com a `height` dada); `rowRef` vai no
 * `<tr>` de cada chave
 */
export const useRowMotion = <T>({
  rows,
  getRowKey,
  enabled
}: {
  rows: T[]
  getRowKey: (row: T, index: number) => string
  enabled?: boolean
}) => {
  const keys = rows.map((row, index) => getRowKey(row, index))
  const signature = keys.join('\n')
  const [shown, setShown] = useState({ signature, rows })
  const [leaving, setLeaving] = useState<LeavingRow<T>[]>([])
  const elements = useRef(new Map<string, HTMLTableRowElement>())
  const tops = useRef(new Map<string, number>())
  const heights = useRef(new Map<string, number>())
  const phases = useRef(new Map<string, LeavingPhase>())
  const measured = useRef(false)

  if (signature !== shown.signature) {
    const current = new Set(keys)
    const gone =
      enabled && motionAllowed()
        ? shown.rows.flatMap((row, index) => {
            const key = getRowKey(row, index)
            return current.has(key)
              ? []
              : [{ key, row, index, phase: 'fade' as const }]
          })
        : []
    setShown({ signature, rows })
    setLeaving((prev) => [
      ...prev.filter((item) => !current.has(item.key)),
      ...gone
    ])
  }

  const displayRows: MotionRow<T>[] = rows.map((row, index) => ({
    key: keys[index],
    row,
    index
  }))
  ;[...leaving]
    .sort((a, b) => a.index - b.index)
    .forEach((item) =>
      displayRows.splice(Math.min(item.index, displayRows.length), 0, {
        key: item.key,
        row: item.row,
        index: item.index,
        leaving: item.phase,
        height: item.height
      })
    )

  useLayoutEffect(() => {
    if (!enabled || !motionAllowed()) return
    const remeasure = () =>
      elements.current.forEach((el, key) => {
        tops.current.set(key, el.offsetTop)
        heights.current.set(key, el.offsetHeight)
      })

    leaving.forEach((item) => {
      const el = elements.current.get(item.key)
      if (!el || phases.current.get(item.key) === item.phase) return
      phases.current.set(item.key, item.phase)
      if (item.phase === 'fade') {
        el.animate([{ opacity: 1 }, { opacity: 0 }], {
          duration: FADE_MS,
          easing: 'ease-out',
          fill: 'forwards'
        }).onfinish = () => {
          const height = heights.current.get(item.key) ?? el.offsetHeight
          setLeaving((prev) =>
            prev.map((other) =>
              other.key === item.key
                ? { ...other, phase: 'collapse', height }
                : other
            )
          )
        }
        return
      }
      el.animate([{ height: `${item.height ?? 0}px` }, { height: '0px' }], {
        duration: COLLAPSE_MS,
        easing: 'ease-in-out',
        fill: 'forwards'
      }).onfinish = () => {
        phases.current.delete(item.key)
        remeasure()
        setLeaving((prev) => prev.filter((other) => other.key !== item.key))
      }
    })

    const collapsing = leaving.some((item) => item.phase === 'collapse')
    keys.forEach((key) => {
      if (collapsing) return
      const el = elements.current.get(key)
      if (!el) return
      const previous = tops.current.get(key)
      const delta = previous == null ? 0 : previous - el.offsetTop
      if (delta !== 0) {
        el.animate(
          [
            { transform: `translateY(${delta}px)` },
            { transform: 'translateY(0)' }
          ],
          { duration: MOVE_MS, easing: 'ease-in-out' }
        )
      } else if (previous == null && measured.current) {
        el.animate([{ opacity: 0 }, { opacity: 1 }], {
          duration: MOVE_MS,
          easing: 'ease-in'
        })
      }
    })

    const live = new Set([...keys, ...leaving.map((item) => item.key)])
    ;[tops, heights].forEach((map) =>
      map.current.forEach((_, key) => {
        if (!live.has(key)) map.current.delete(key)
      })
    )
    remeasure()
    measured.current = true
  })

  const rowRef = (key: string) => (el: HTMLTableRowElement | null) => {
    if (!el) return
    elements.current.set(key, el)
    return () => {
      elements.current.delete(key)
    }
  }

  return { displayRows, rowRef }
}
