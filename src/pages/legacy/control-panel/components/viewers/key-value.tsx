/* eslint-disable @typescript-eslint/no-explicit-any */

import dayjs from 'dayjs'
import { useTheme } from '@/theme'
import { MESSAGES } from '@/constants/messages'

const isObject = (value: any): boolean => {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

const handleValue = (key: string, value: any) => {
  if (value === undefined) return 'undefined'
  if (value === null) return 'null'
  if (value === '') return '-'

  const strValue = String(value)
  const keyIsDateTime =
    typeof value === 'string' &&
    /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d{3})?Z?$/.test(value)

  if (key === 'current') {
    return (Number(value) / 1000).toFixed(1).replace('.', ',') + ' A'
  }
  if (key === 'voltage') {
    return (Number(value) / 1000).toFixed(1).replace('.', ',') + ' V'
  }
  if (keyIsDateTime) {
    return dayjs(value).format('DD/MM/YYYY HH:mm:ss')
  }

  if (typeof value === 'boolean') return strValue

  return value
}

const KeyValueData = ({
  title,
  list,
}: {
  title: string
  list?: { [key: string]: any } | null
}) => {
  const { theme, isMobile } = useTheme()

  const data = Object.entries(list ?? {}).sort(([a], [b]) =>
    a.localeCompare(b),
  )

  const rowBg = (index: number) =>
    index % 2 === 0 ? theme.background.secondary : theme.background.primary

  const renderSubEntries = (
    obj: Record<string, any>,
    _parentKey: string,
    bgColor: string,
  ) => {
    const entries = Object.entries(obj).sort(([a], [b]) => a.localeCompare(b))
    return entries.map(([subKey, subVal]) => (
      <div
        key={subKey}
        className={`py-2 px-4 ${isMobile ? 'flex flex-col pl-8' : 'flex items-center'}`}
        style={{ backgroundColor: bgColor }}
      >
        {!isMobile && <div className="w-1/2" />}
        <div
          className={`text-sm font-medium ${isMobile ? '' : 'w-1/4 pl-4'}`}
          style={{ color: theme.text.opacity }}
        >
          {subKey}
        </div>
        <div
          className={`text-sm font-semibold text-right ${isMobile ? '' : 'w-1/4'}`}
          style={{ color: theme.text.primary }}
        >
          {handleValue(subKey, subVal)}
        </div>
      </div>
    ))
  }

  const renderArrayItems = (arr: any[], parentKey: string, bgColor: string) => {
    return arr.map((item, idx) => {
      if (isObject(item)) {
        return (
          <div key={idx}>
            <div
              className="flex items-center py-2 px-4"
              style={{ backgroundColor: bgColor }}
            >
              <div className="w-1/2" />
              <div
                className="text-sm font-semibold"
                style={{ color: theme.text.secondary }}
              >
                [{idx}]
              </div>
            </div>
            {Object.entries(item)
              .sort(([a], [b]) => a.localeCompare(b))
              .map(([subKey, subVal]) => (
                <div
                  key={subKey}
                  className={`py-2 px-4 ${isMobile ? 'flex flex-col pl-8' : 'flex items-center'}`}
                  style={{ backgroundColor: bgColor }}
                >
                  {!isMobile && <div className="w-1/2" />}
                  <div className={`${isMobile ? '' : 'w-1/4 pl-8'}`}>
                    <span
                      className="text-sm font-medium"
                      style={{ color: theme.text.opacity }}
                    >
                      {subKey}
                    </span>
                  </div>
                  <div
                    className={`text-sm font-semibold text-right ${isMobile ? '' : 'w-1/4'}`}
                    style={{ color: theme.text.primary }}
                  >
                    {handleValue(subKey, subVal)}
                  </div>
                </div>
              ))}
          </div>
        )
      }
      return (
        <div
          key={idx}
          className="flex items-center py-2 px-4"
          style={{ backgroundColor: bgColor }}
        >
          <div className="w-1/2" />
          <div
            className="text-sm font-semibold"
            style={{ color: theme.text.secondary }}
          >
            [{idx}]
          </div>
          <div
            className="text-sm font-semibold flex-1 text-right"
            style={{ color: theme.text.primary }}
          >
            {handleValue(parentKey, item)}
          </div>
        </div>
      )
    })
  }

  return (
    <>
      <div className="text-md font-medium my-2">{title}</div>
      <div className="mt-2.5 mb-3">
        <hr style={{ color: theme.border.secondary, opacity: 0.5 }} />
      </div>
      <div
        className="border rounded-lg overflow-hidden"
        style={{ borderColor: theme.border.secondary }}
      >
        {data.length === 0 && (
          <div
            className="p-8 text-center text-sm italic"
            style={{
              backgroundColor: theme.background.primary,
              borderColor: theme.border.secondary,
              color: theme.text.secondary,
            }}
          >
            {MESSAGES.content.table}
          </div>
        )}
        {data.map(([key, value], index) => {
          const bg = rowBg(index)
          const isObj = isObject(value)
          const isArr = Array.isArray(value)
          const isComplex = isObj || isArr

          return (
            <div key={key}>
              <div
                className="flex items-center py-2 px-4"
                style={{ backgroundColor: bg }}
              >
                <div
                  className="text-sm font-medium w-1/2"
                  style={{ color: theme.text.opacity }}
                >
                  {key}
                </div>
                {!isComplex && (
                  <div
                    className="text-sm font-semibold w-1/2 text-right"
                    style={{ color: theme.text.primary }}
                  >
                    {handleValue(key, value)}
                  </div>
                )}
              </div>
              {isObj && renderSubEntries(value, key, bg)}
              {isArr && renderArrayItems(value, key, bg)}
            </div>
          )
        })}
      </div>
    </>
  )
}

export { KeyValueData }
