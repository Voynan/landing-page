import { useEffect, useState } from "react"

import {
  copyText,
  type ClipboardWriter,
  type CopyTextResult,
} from "@/utils/clipboard"

export function useCopyText(
  text: string,
  clipboard?: ClipboardWriter | null,
  initialResult: CopyTextResult | "idle" = "idle",
) {
  const [result, setResult] = useState(initialResult)

  useEffect(() => {
    if (result !== "copied") return

    const timeout = window.setTimeout(() => setResult("idle"), 2_000)
    return () => window.clearTimeout(timeout)
  }, [result])

  async function copy() {
    const nextResult = await copyText(text, clipboard)
    setResult(nextResult)
    return nextResult
  }

  return { result, copy }
}
