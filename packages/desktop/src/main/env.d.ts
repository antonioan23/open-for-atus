interface ImportMetaEnv {
  readonly ATUS_CHANNEL: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}

declare module "virtual:open-for-atus-server" {
  export namespace Server {
    export const listen: typeof import("../../../open-for-atus/dist/types/src/node").Server.listen
    export type Listener = import("../../../open-for-atus/dist/types/src/node").Server.Listener
  }
  export namespace Config {
    export const get: typeof import("../../../open-for-atus/dist/types/src/node").Config.get
    export type Info = import("../../../open-for-atus/dist/types/src/node").Config.Info
  }
  export const bootstrap: typeof import("../../../open-for-atus/dist/types/src/node").bootstrap
}
