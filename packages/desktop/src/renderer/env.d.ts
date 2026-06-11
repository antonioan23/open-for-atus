import type { ElectronAPI } from "../preload/types"

declare global {
  interface Window {
    api: ElectronAPI
    __ATUS__?: {
      deepLinks?: string[]
    }
  }
}
