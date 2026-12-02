export type CategoriesTab = 'policies' | 'units' | 'scope'

export const categoriesPath = (condoId: string) =>
  `/condominiums/condominiums/delivery-categories/${condoId}`
