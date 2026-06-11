declare global {
  const ATUS_VERSION: string
  const ATUS_CHANNEL: string
}

export const InstallationVersion = typeof ATUS_VERSION === "string" ? ATUS_VERSION : "local"
export const InstallationChannel = typeof ATUS_CHANNEL === "string" ? ATUS_CHANNEL : "local"
export const InstallationLocal = InstallationChannel === "local"
