import { CopyButton } from "@/components/ui/CopyButton"
import { LiveRegion } from "@/components/ui/LiveRegion"
import { useCopyText } from "@/hooks/useCopyText"

type RealCodeSampleLabels = {
  copyCode: string
  copied: string
  copyFailed: string
}

type RealCodeSampleProps = {
  code: string
  labels: RealCodeSampleLabels
}

export function RealCodeSample({ code, labels }: RealCodeSampleProps) {
  const { result, copy } = useCopyText(code)
  const copied = result === "copied"
  const manual = result === "manual"

  return (
    <div className="real-code-sample">
      <div className="real-code-sample__toolbar">
        <span aria-hidden="true">Aegis</span>
        <CopyButton
          className="data-[state=copied]:text-[var(--color-copper-light)]"
          variant="ghost"
          size="sm"
          copied={copied}
          label={labels.copyCode}
          copiedLabel={labels.copied}
          onClick={() => void copy()}
        />
      </div>
      <pre tabIndex={0}>
        <code>{code}</code>
      </pre>
      <LiveRegion
        className={manual ? "real-code-sample__feedback" : "sr-only"}
        message={manual ? labels.copyFailed : copied ? labels.copied : ""}
      />
    </div>
  )
}

export type { RealCodeSampleLabels, RealCodeSampleProps }
