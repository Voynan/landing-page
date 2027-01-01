import overviewDesktop from "@/content/bull-ledger/viewport/pt-desktop/overview-viewport.png"
import overviewMobile from "@/content/bull-ledger/viewport/pt-mobile/overview-viewport.png"
import salesDesktop from "@/content/bull-ledger/viewport/pt-desktop/sales-history-viewport.png"
import salesMobile from "@/content/bull-ledger/viewport/pt-mobile/sales-history-viewport.png"
import targetsDesktop from "@/content/bull-ledger/viewport/pt-desktop/targets-viewport.png"
import targetsMobile from "@/content/bull-ledger/viewport/pt-mobile/targets-viewport.png"

import type { GalleryMedia } from "../contracts.js"

export const bullledgerGallery = {
  approval: "approved",
  source:
    "Voynan-provided BullLedger captures from src/assets/bull-ledger/viewport, approved by the maintainer for public use",
  controls: {
    previous: "Captura anterior",
    next: "Próxima captura",
    enlarge: "Ampliar captura",
    close: "Fechar visualização ampliada",
    unavailable: "Captura indisponível.",
  },
  slides: [
    {
      name: "Visão geral",
      desktopSrc: overviewDesktop,
      mobileSrc: overviewMobile,
      alt: "Visão geral do BullLedger com valor da carteira, rentabilidade e gráfico de desempenho mensal.",
    },
    {
      name: "Histórico de vendas",
      desktopSrc: salesDesktop,
      mobileSrc: salesMobile,
      alt: "Histórico de vendas com filtros e o lucro ou prejuízo de cada venda.",
    },
    {
      name: "Metas",
      desktopSrc: targetsDesktop,
      mobileSrc: targetsMobile,
      alt: "Metas para comparar investimentos por conta, tipo de ativo ou carteira.",
    },
  ],
} satisfies GalleryMedia
