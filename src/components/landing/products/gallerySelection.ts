import { createContext } from "react"

import type { ProductId } from "@/content"

export type GallerySelection = {
  index: number
  enlarged: boolean
}

type GallerySelections = {
  selections: Partial<Record<ProductId, GallerySelection>>
  select: (product: ProductId, selection: GallerySelection) => void
}

export const GallerySelectionContext = createContext<GallerySelections | null>(
  null,
)
