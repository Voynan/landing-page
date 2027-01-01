import { Check, Copy } from "lucide-react"
import type { ComponentProps } from "react"

import { Button } from "@/components/ui/button"

type CopyButtonProps = ComponentProps<typeof Button> & {
  copied: boolean
  label: string
  copiedLabel: string
}

export function CopyButton({
  copied,
  label,
  copiedLabel,
  ...props
}: CopyButtonProps) {
  return (
    <Button {...props} type="button" data-state={copied ? "copied" : "idle"}>
      {copied ? (
        <Check className="copy-button__check" aria-hidden="true" />
      ) : (
        <Copy aria-hidden="true" />
      )}
      {copied ? copiedLabel : label}
    </Button>
  )
}
