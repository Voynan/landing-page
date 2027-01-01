const version = "v1.0.0"
const source = "Voynan/aegis"
export const aegisRepository = `https://github.com/${source}`

export const aegisDocumentation = {
  href: `${aegisRepository}/blob/${version}/docs/README.md`,
  approval: "approved",
} as const

export const aegisEvidence = {
  releaseStatus: version,
  license: "MIT",
  environments: ["Python 3.12–3.15"],
  source,
  code: "pip install aegis-voynan",
  approval: "approved" as const,
}
