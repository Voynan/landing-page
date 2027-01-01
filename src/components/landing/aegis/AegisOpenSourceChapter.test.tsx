// @vitest-environment jsdom

import "@testing-library/jest-dom/vitest"

import userEvent from "@testing-library/user-event"
import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react"
import { afterEach, expect, it, vi } from "vitest"

import { AegisOpenSourceChapter } from "@/components/landing/aegis/AegisOpenSourceChapter"
import { RealCodeSample } from "@/components/landing/aegis/RealCodeSample"
import { getLandingContent } from "@/content"
import type { AllowedEvent } from "@/lib/analytics"

const labels = {
  sectionLabel: "Open source",
  evidencePending: "Real code awaiting approval",
  linkPending: "Destination awaiting approval",
  linksLabel: "Aegis technical links",
  copyCode: "Copy code",
  copied: "Code copied",
  copyFailed: "Copy unavailable; select the code manually",
} as const

afterEach(() => {
  cleanup()
  vi.useRealTimers()
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
})

it.each(["en", "pt"] as const)(
  "shows the published Aegis package and versioned documentation in %s",
  (locale) => {
    const content = getLandingContent(locale).aegis
    render(<AegisOpenSourceChapter content={content} labels={labels} />)

    expect(screen.getByText(/Open source .*PyPI/)).toBeVisible()
    expect(screen.queryAllByRole("term")).toHaveLength(0)
    expect(
      screen.queryByText(/v1\.0\.0|MIT|Python 3\.12|Voynan\/aegis/),
    ).not.toBeInTheDocument()
    expect(screen.getByText("pip install aegis-voynan")).toBeVisible()
    expect(screen.getByRole("button", { name: labels.copyCode })).toBeVisible()
    expect(
      screen.getByRole("link", { name: content.documentation.label }),
    ).toHaveAttribute(
      "href",
      "https://github.com/Voynan/aegis/blob/v1.0.0/docs/README.md",
    )
  },
)

it("explains how rotating the master key affects stored files", () => {
  render(
    <AegisOpenSourceChapter
      content={getLandingContent("en").aegis}
      labels={labels}
    />,
  )
  expect(
    screen.getByText(/rotate the master key without re-encrypting/i),
  ).toBeVisible()
})

it("renders only approved development-stage facts and the GitHub destination", () => {
  const base = getLandingContent("en").aegis

  render(
    <AegisOpenSourceChapter
      content={{
        ...base,
        stage: "development",
        kicker: "Open source / Coming soon",
      }}
      labels={labels}
    />,
  )

  expect(screen.getByText(/Coming soon/i)).toBeInTheDocument()
  expect(
    screen.getByRole("heading", {
      name: "File encryption, without the friction.",
    }),
  ).toBeInTheDocument()
  expect(screen.getByText(base.support)).toBeInTheDocument()
  expect(screen.getByRole("img", { name: /Aegis logo/i })).toBeInTheDocument()
  expect(screen.getByText("AEGIS")).toBeVisible()
  expect(document.querySelector("code")).not.toBeInTheDocument()
  expect(
    screen.getByRole("navigation", { name: labels.linksLabel }),
  ).toBeInTheDocument()
  expect(screen.getByRole("link", { name: "View on GitHub" })).toHaveAttribute(
    "href",
    "https://github.com/Voynan/aegis",
  )
  expect(
    screen.queryByRole("link", { name: "Read the docs" }),
  ).not.toBeInTheDocument()
  expect(screen.queryByText(labels.evidencePending)).not.toBeInTheDocument()
})

it("does not target absent technical evidence during development motion", async () => {
  vi.stubGlobal(
    "matchMedia",
    vi.fn((query: string) => ({
      matches: query === "(min-width: 61.3125rem)",
      media: query,
      onchange: null,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      addListener: vi.fn(),
      removeListener: vi.fn(),
      dispatchEvent: vi.fn(() => true),
    })),
  )
  const consoleWarn = vi.spyOn(console, "warn").mockImplementation(() => {})

  render(
    <AegisOpenSourceChapter
      content={{ ...getLandingContent("en").aegis, stage: "development" }}
      labels={labels}
    />,
  )

  await waitFor(() => {
    expect(document.querySelector("#aegis")).toHaveAttribute(
      "data-motion-profile",
      "desktop",
    )
  })
  expect(consoleWarn).not.toHaveBeenCalledWith(
    expect.stringContaining("GSAP target"),
  )
})

it("renders approved technical evidence and destinations", () => {
  const base = getLandingContent("en").aegis

  render(
    <AegisOpenSourceChapter
      labels={labels}
      content={{
        ...base,
        stage: "released",
        github: {
          label: "View on GitHub",
          href: "https://github.com/voynan/aegis",
          approval: "approved",
        },
        documentation: {
          label: "Read the docs",
          href: "https://docs.voynan.com/aegis",
          approval: "approved",
        },
        technicalEvidence: {
          releaseStatus: "Private beta",
          license: "MIT",
          code: 'await aegis.encrypt("report.pdf")',
          environments: ["Browser", "Node.js"],
          source: "Aegis repository",
          approval: "approved",
        },
      }}
    />,
  )

  expect(document.querySelector("code")).toHaveTextContent(
    'await aegis.encrypt("report.pdf")',
  )
  expect(
    screen.getByRole("group", { name: labels.sectionLabel }),
  ).toBeInTheDocument()
  expect(screen.queryByText("Private beta")).not.toBeInTheDocument()
  expect(screen.getByRole("link", { name: "View on GitHub" })).toHaveAttribute(
    "href",
    "https://github.com/voynan/aegis",
  )
})

it("marks new-tab links with decorative arrows while keeping their accessible labels", () => {
  const content = getLandingContent("en").aegis
  render(<AegisOpenSourceChapter content={content} labels={labels} />)

  for (const destination of [content.github, content.documentation]) {
    const link = screen.getByRole("link", { name: destination.label })
    expect(link).toHaveAttribute("target", "_blank")
    expect(link.querySelector("svg")).toHaveAttribute("aria-hidden", "true")
  }
})

it("reports each approved Aegis destination", async () => {
  const user = userEvent.setup()
  const events: AllowedEvent[] = []
  const base = getLandingContent("en").aegis

  render(
    <AegisOpenSourceChapter
      labels={labels}
      trackEvent={(event) => events.push(event)}
      content={{
        ...base,
        stage: "released",
        github: {
          label: "View on GitHub",
          href: "https://github.com/voynan/aegis",
          approval: "approved",
        },
        documentation: {
          label: "Read the docs",
          href: "https://docs.voynan.com/aegis",
          approval: "approved",
        },
      }}
    />,
  )

  await user.click(screen.getByRole("link", { name: "View on GitHub" }))
  await user.click(screen.getByRole("link", { name: "Read the docs" }))

  expect(events).toEqual([
    { name: "aegis_github_click" },
    { name: "aegis_docs_click" },
  ])
})

it("confirms the exact copy on the button for two seconds and announces it", async () => {
  vi.useFakeTimers()
  userEvent.setup()
  const writeText = vi
    .spyOn(navigator.clipboard, "writeText")
    .mockResolvedValue(undefined)

  render(
    <RealCodeSample
      code={'await aegis.encrypt("report.pdf")'}
      labels={labels}
    />,
  )

  const button = screen.getByRole("button", { name: labels.copyCode })
  button.focus()
  await act(async () => {
    fireEvent.click(button)
  })

  expect(writeText).toHaveBeenCalledWith('await aegis.encrypt("report.pdf")')
  expect(screen.getByRole("button", { name: labels.copied })).toHaveFocus()
  expect(screen.getByRole("status")).toHaveTextContent(labels.copied)

  act(() => vi.advanceTimersByTime(2_000))
  expect(screen.getByRole("button", { name: labels.copyCode })).toHaveFocus()
  expect(screen.getByRole("status")).toBeEmptyDOMElement()
})

it("keeps code selectable and announces clipboard failure", async () => {
  const user = userEvent.setup()

  vi.spyOn(navigator.clipboard, "writeText").mockRejectedValue(
    new Error("denied"),
  )

  render(
    <RealCodeSample
      code={'await aegis.encrypt("report.pdf")'}
      labels={labels}
    />,
  )

  await user.click(screen.getByRole("button", { name: labels.copyCode }))

  expect(document.querySelector("code")).toHaveTextContent(
    'await aegis.encrypt("report.pdf")',
  )
  expect(screen.getByRole("status")).toHaveTextContent(labels.copyFailed)
})
