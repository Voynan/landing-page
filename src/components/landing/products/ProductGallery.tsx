import { ChevronLeft, ChevronRight, Maximize2, X } from "lucide-react"
import { Dialog } from "radix-ui"
import { useContext, useRef, useState } from "react"

import {
  GallerySelectionContext,
  type GallerySelection,
} from "@/components/landing/products/gallerySelection"
import { Button } from "@/components/ui/button"
import type { GalleryMedia, ProductId } from "@/content/contracts"

type ProductGalleryProps = {
  productId: ProductId
  media: GalleryMedia
  caption: string
}

type Slide = GalleryMedia["slides"][number]

function Screenshot({
  slide,
  unavailable,
  move,
}: {
  slide: Slide
  unavailable: string
  move: (offset: number) => void
}) {
  const [failed, setFailed] = useState(false)
  const start = useRef<{ x: number; y: number } | null>(null)

  return (
    <div
      className="product-gallery__viewport"
      data-testid="product-media"
      data-clarity-mask="true"
      onPointerDown={(event) => {
        if (!event.isPrimary || event.button !== 0) return
        start.current = { x: event.clientX, y: event.clientY }
        event.currentTarget.setPointerCapture(event.pointerId)
      }}
      onPointerCancel={() => {
        start.current = null
      }}
      onPointerUp={(event) => {
        if (!event.isPrimary || !start.current) return
        const dx = event.clientX - start.current.x
        const dy = event.clientY - start.current.y
        start.current = null
        if (Math.abs(dx) >= 36 && Math.abs(dx) > Math.abs(dy)) {
          move(dx < 0 ? 1 : -1)
        }
      }}
    >
      <picture hidden={failed}>
        <source
          media="(max-width: 61.25rem) and (orientation: portrait)"
          srcSet={slide.mobileSrc}
          width={780}
          height={1688}
        />
        <img
          src={slide.desktopSrc}
          alt={slide.alt}
          width={2880}
          height={1800}
          loading={failed ? "eager" : "lazy"}
          draggable={false}
          onError={() => setFailed(true)}
          onLoad={() => setFailed(false)}
        />
      </picture>
      {failed ? (
        <p role="status">
          {unavailable} {slide.alt}
        </p>
      ) : null}
    </div>
  )
}

export function ProductGallery({
  productId,
  media,
  caption,
}: ProductGalleryProps) {
  const stage = useContext(GallerySelectionContext)
  const [local, setLocal] = useState({ index: 0, enlarged: false })
  const { slides, controls } = media
  const selection = stage?.selections[productId] ?? local
  const { index } = selection
  const slide = slides[index]

  function select(next: GallerySelection) {
    if (stage) stage.select(productId, next)
    else setLocal(next)
  }

  function move(offset: number) {
    select({
      ...selection,
      index: (index + offset + slides.length) % slides.length,
    })
  }

  function renderGallery(enlarged: boolean) {
    return (
      <figure
        className="product-gallery"
        aria-label={caption}
        onKeyDown={(event) => {
          if (event.altKey || event.ctrlKey || event.metaKey) return
          if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return
          event.preventDefault()
          move(event.key === "ArrowRight" ? 1 : -1)
        }}
      >
        <figcaption className="product-gallery__toolbar">
          <span
            className="product-gallery__caption"
            aria-live="polite"
            aria-atomic="true"
          >
            <span className="product-gallery__count">
              {index + 1} / {slides.length}
            </span>
            <span>{slide.name}</span>
          </span>
          <Button
            variant="ghost"
            size="icon"
            aria-label={controls.previous}
            type="button"
            onClick={() => move(-1)}
          >
            <ChevronLeft aria-hidden="true" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            aria-label={controls.next}
            type="button"
            onClick={() => move(1)}
          >
            <ChevronRight aria-hidden="true" />
          </Button>
          {enlarged ? (
            <Dialog.Close asChild>
              <Button
                variant="ghost"
                size="icon"
                type="button"
                aria-label={controls.close}
              >
                <X aria-hidden="true" />
              </Button>
            </Dialog.Close>
          ) : (
            <Dialog.Trigger asChild>
              <Button
                variant="ghost"
                size="icon"
                type="button"
                aria-label={controls.enlarge}
              >
                <Maximize2 aria-hidden="true" />
              </Button>
            </Dialog.Trigger>
          )}
        </figcaption>
        <Screenshot
          key={slide.desktopSrc}
          slide={slide}
          unavailable={controls.unavailable}
          move={move}
        />
      </figure>
    )
  }

  return (
    <Dialog.Root
      open={selection.enlarged}
      onOpenChange={(enlarged) => select({ index, enlarged })}
    >
      {renderGallery(false)}
      <Dialog.Portal>
        <Dialog.Overlay className="product-gallery-overlay" />
        <Dialog.Content
          className="product-gallery-dialog"
          aria-describedby={undefined}
        >
          <Dialog.Title className="sr-only">{caption}</Dialog.Title>
          {renderGallery(true)}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
