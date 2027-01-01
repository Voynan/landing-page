import overviewDesktop from "@/content/bull-ledger/viewport/en-desktop/overview-viewport.png"
import overviewMobile from "@/content/bull-ledger/viewport/en-mobile/overview-viewport.png"
import salesDesktop from "@/content/bull-ledger/viewport/en-desktop/sales-history-viewport.png"
import salesMobile from "@/content/bull-ledger/viewport/en-mobile/sales-history-viewport.png"
import targetsDesktop from "@/content/bull-ledger/viewport/en-desktop/targets-viewport.png"
import targetsMobile from "@/content/bull-ledger/viewport/en-mobile/targets-viewport.png"

import type { GalleryMedia } from "../contracts.js"

export const bullledgerGallery = {
  approval: "approved",
  source:
    "Voynan-provided BullLedger captures from src/assets/bull-ledger/viewport, approved by the maintainer for public use",
  controls: {
    previous: "Previous screenshot",
    next: "Next screenshot",
    enlarge: "Enlarge screenshot",
    close: "Close enlarged view",
    unavailable: "Screenshot unavailable.",
  },
  slides: [
    {
      name: "Overview",
      desktopSrc: overviewDesktop,
      mobileSrc: overviewMobile,
      alt: "BullLedger overview with portfolio value, returns and a monthly performance chart.",
    },
    {
      name: "Sales history",
      desktopSrc: salesDesktop,
      mobileSrc: salesMobile,
      alt: "Sales history with filters and the profit or loss on each sale.",
    },
    {
      name: "Targets",
      desktopSrc: targetsDesktop,
      mobileSrc: targetsMobile,
      alt: "Targets for comparing investments by account, asset type or portfolio.",
    },
  ],
} satisfies GalleryMedia
