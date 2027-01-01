import { useEffect, useRef, type RefObject } from "react"

import { CopyButton } from "@/components/ui/CopyButton"
import { LiveRegion } from "@/components/ui/LiveRegion"
import { useCopyText } from "@/hooks/useCopyText"
import { cn } from "@/lib/utils"
import { track, type AnalyticsTrack } from "@/lib/analytics"
import type { ClipboardWriter, CopyTextResult } from "@/utils/clipboard"

type CopyEmailLabels = {
  copyEmail: string
  emailCopied: string
  copyUnavailable: string
  manualEmailLabel: string
}

type CopyEmailActionProps = {
  buttonRef?: RefObject<HTMLButtonElement | null>
  clipboard?: ClipboardWriter | null
  email: string
  emphasized?: boolean
  initialResult?: CopyTextResult | "idle"
  labels: CopyEmailLabels
  trackEvent?: AnalyticsTrack
}

export function CopyEmailAction({
  buttonRef,
  clipboard,
  email,
  emphasized = false,
  initialResult = "idle",
  labels,
  trackEvent = track,
}: CopyEmailActionProps) {
  const { result, copy } = useCopyText(email, clipboard, initialResult)
  const manualInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (result !== "manual") return

    manualInputRef.current?.focus()
    manualInputRef.current?.select()
  }, [result])

  const handleCopy = async () => {
    const nextResult = await copy()
    if (nextResult === "copied") trackEvent({ name: "email_copy" })
  }

  return (
    <div
      className="copy-email-action"
      data-emphasized={emphasized || undefined}
    >
      <a href={`mailto:${email}`}>{email}</a>
      <CopyButton
        ref={buttonRef}
        className="copy-email-action__button"
        variant={emphasized ? "default" : "outline"}
        copied={result === "copied"}
        label={labels.copyEmail}
        copiedLabel={labels.emailCopied}
        onClick={() => void handleCopy()}
      />

      {result === "manual" ? (
        <input
          ref={manualInputRef}
          className="copy-email-action__manual"
          aria-label={labels.manualEmailLabel}
          readOnly
          value={email}
        />
      ) : null}

      {/* The control already shows the confirmation, so the copied state is
          announced only; the manual instruction stays visible because it
          explains the field that appears beside it. */}
      <LiveRegion
        className={cn(
          "copy-email-action__status",
          result !== "manual" && "sr-only",
        )}
        message={
          result === "copied"
            ? labels.emailCopied
            : result === "manual"
              ? labels.copyUnavailable
              : ""
        }
      />
    </div>
  )
}

export type { CopyEmailActionProps, CopyEmailLabels }
