import type { FC } from 'react'
import { Chip } from '@/components/common'
import { useTheme, withAlpha } from '@/theme'
import type { IDeliveryCategory } from '../../../types'
import { categoryColor } from '../model/category-model'
import { SCOPE_DRAG_TYPE } from './scope-locker-card'

interface ScopeCategoriesProps {
  categories: IDeliveryCategory[]
  uncovered: string[]
  readOnly: boolean
}

const ScopeCategories: FC<ScopeCategoriesProps> = ({ categories, uncovered, readOnly }) => {
  const { theme } = useTheme()

  return (
    <div className="flex flex-wrap gap-2">
      {categories.map((category) => (
        <span
          key={category.id}
          draggable={!readOnly}
          onDragStart={(event) => {
            event.dataTransfer.setData(SCOPE_DRAG_TYPE, category.id)
            event.dataTransfer.effectAllowed = 'link'
          }}
          className="inline-flex rounded-full"
          style={{
            backgroundColor: withAlpha(categoryColor(category.code, theme), 0.14),
            cursor: readOnly ? 'default' : 'grab',
            outline: uncovered.includes(category.id) ? `1px dashed ${theme.text.warning}` : undefined
          }}
        >
          <Chip>{`C${category.code} · ${category.name}`}</Chip>
        </span>
      ))}
    </div>
  )
}

export { ScopeCategories }
