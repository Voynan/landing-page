// @vitest-environment jsdom

import "@testing-library/jest-dom/vitest"

import {
  cleanup,
  fireEvent,
  render,
  screen,
  within,
} from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { afterEach, expect, it } from "vitest"

import { ProductEvidence } from "@/components/landing/products/ProductEvidence"
import { getLandingContent, type Locale } from "@/content"
import { createI18n } from "@/i18n"

function evidence(locale: Locale) {
  const { t } = createI18n(locale)
  return (
    <ProductEvidence
      product={getLandingContent(locale).products.items[0]}
      caption={t("products.mediaCaption.bullledger")}
      comingSoonLabel={t("products.comingSoon")}
    />
  )
}

afterEach(cleanup)

it("cycles through all three screens in both directions without changing products", async () => {
  const user = userEvent.setup()
  render(evidence("en"))

  const next = screen.getByRole("button", { name: "Next screenshot" })
  expect(screen.getByText("Overview")).toBeVisible()
  await user.click(next)
  expect(screen.getByText("Sales history")).toBeVisible()
  expect(next).toHaveFocus()
  await user.keyboard("{ArrowRight}")
  expect(screen.getByText("Targets")).toBeVisible()
  await user.click(next)
  expect(screen.getByText("Overview")).toBeVisible()
  await user.click(screen.getByRole("button", { name: "Previous screenshot" }))
  expect(screen.getByText("Targets")).toBeVisible()
  await user.keyboard("{ArrowLeft}")
  expect(screen.getByText("Sales history")).toBeVisible()
})

it("keeps the selected screen when the locale changes and serves the matching viewport pair", async () => {
  const user = userEvent.setup()
  const view = render(evidence("en"))
  await user.click(screen.getByRole("button", { name: "Next screenshot" }))
  const sales = screen.getByRole("img", { name: /sales history/i })
  expect(sales.getAttribute("src")).toContain("/viewport/en-desktop/")
  expect(sales.closest("picture")?.querySelector("source")?.srcset).toContain(
    "/viewport/en-mobile/",
  )

  view.rerender(evidence("pt"))
  const localized = screen.getByRole("img")
  expect(localized).not.toHaveAccessibleName(/sales history/i)
  expect(localized.getAttribute("src")).toContain("/viewport/pt-desktop/")
  expect(
    localized.closest("picture")?.querySelector("source")?.srcset,
  ).toContain("/viewport/pt-mobile/")
  expect(localized.getAttribute("src")?.split("/").at(-1)).toEqual(
    sales.getAttribute("src")?.split("/").at(-1),
  )
  expect(localized.closest('[data-clarity-mask="true"]')).not.toBeNull()
  expect(
    screen.queryByRole("button", { name: "Next screenshot" }),
  ).not.toBeInTheDocument()
})

it("lets visitors browse an enlarged screenshot and restores focus on Escape", async () => {
  const user = userEvent.setup()
  render(evidence("en"))
  const expand = screen.getByRole("button", { name: "Enlarge screenshot" })
  await user.click(expand)
  const dialog = within(screen.getByRole("dialog", { name: /BullLedger/i }))
  expect(
    dialog.getByRole("img").closest('[data-clarity-mask="true"]'),
  ).not.toBeNull()
  await user.click(dialog.getByRole("button", { name: "Next screenshot" }))
  expect(dialog.getByText("Sales history")).toBeVisible()
  await user.keyboard("{Escape}")
  expect(screen.queryByRole("dialog")).not.toBeInTheDocument()
  expect(screen.getByText("Sales history")).toBeVisible()
  expect(expand).toHaveFocus()
})

it("keeps navigation available if a screenshot fails to load", async () => {
  const user = userEvent.setup()
  render(evidence("en"))
  fireEvent.error(screen.getByRole("img"))
  expect(screen.getByText(/screenshot unavailable/i)).toBeVisible()
  await user.click(screen.getByRole("button", { name: "Next screenshot" }))
  expect(screen.getByRole("img", { name: /sales history/i })).toBeVisible()
  expect(screen.queryByText(/screenshot unavailable/i)).not.toBeInTheDocument()
})
