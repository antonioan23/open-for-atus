import { Config, ConfigProvider, Context, Effect, Layer, Option } from "effect"
import { ConfigService } from "@/effect/config-service"

const bool = (name: string) => Config.boolean(name).pipe(Config.withDefault(false))
const positiveInteger = (name: string) =>
  Config.number(name).pipe(
    Config.map((value) => (Number.isInteger(value) && value > 0 ? value : undefined)),
    Config.orElse(() => Config.succeed(undefined)),
  )
const experimental = bool("ATUS_EXPERIMENTAL")
const enabledByExperimental = (name: string) =>
  Config.all({ experimental, enabled: Config.boolean(name).pipe(Config.option) }).pipe(
    Config.map((flags) => Option.getOrElse(flags.enabled, () => flags.experimental)),
  )

export class Service extends ConfigService.Service<Service>()("@open-for-atus/RuntimeFlags", {
  autoShare: bool("ATUS_AUTO_SHARE"),
  pure: bool("ATUS_PURE"),
  disableDefaultPlugins: bool("ATUS_DISABLE_DEFAULT_PLUGINS"),
  disableEmbeddedWebUi: bool("ATUS_DISABLE_EMBEDDED_WEB_UI"),
  disableExternalSkills: bool("ATUS_DISABLE_EXTERNAL_SKILLS"),
  disableLspDownload: bool("ATUS_DISABLE_LSP_DOWNLOAD"),
  disableClaudeCodePrompt: Config.all({
    broad: bool("ATUS_DISABLE_CLAUDE_CODE"),
    direct: bool("ATUS_DISABLE_CLAUDE_CODE_PROMPT"),
  }).pipe(Config.map((flags) => flags.broad || flags.direct)),
  disableClaudeCodeSkills: Config.all({
    broad: bool("ATUS_DISABLE_CLAUDE_CODE"),
    direct: bool("ATUS_DISABLE_CLAUDE_CODE_SKILLS"),
  }).pipe(Config.map((flags) => flags.broad || flags.direct)),
  enableExa: Config.all({
    experimental,
    enabled: bool("ATUS_ENABLE_EXA"),
    legacy: bool("ATUS_EXPERIMENTAL_EXA"),
  }).pipe(Config.map((flags) => flags.experimental || flags.enabled || flags.legacy)),
  enableParallel: Config.all({
    enabled: bool("ATUS_ENABLE_PARALLEL"),
    legacy: bool("ATUS_EXPERIMENTAL_PARALLEL"),
  }).pipe(Config.map((flags) => flags.enabled || flags.legacy)),
  enableExperimentalModels: bool("ATUS_ENABLE_EXPERIMENTAL_MODELS"),
  enableQuestionTool: bool("ATUS_ENABLE_QUESTION_TOOL"),
  experimentalReferences: enabledByExperimental("ATUS_EXPERIMENTAL_REFERENCES"),
  experimentalBackgroundSubagents: enabledByExperimental("ATUS_EXPERIMENTAL_BACKGROUND_SUBAGENTS"),
  experimentalLspTy: bool("ATUS_EXPERIMENTAL_LSP_TY"),
  experimentalLspTool: enabledByExperimental("ATUS_EXPERIMENTAL_LSP_TOOL"),
  experimentalOxfmt: enabledByExperimental("ATUS_EXPERIMENTAL_OXFMT"),
  experimentalPlanMode: enabledByExperimental("ATUS_EXPERIMENTAL_PLAN_MODE"),
  experimentalEventSystem: enabledByExperimental("ATUS_EXPERIMENTAL_EVENT_SYSTEM"),
  experimentalWorkspaces: enabledByExperimental("ATUS_EXPERIMENTAL_WORKSPACES"),
  experimentalIconDiscovery: enabledByExperimental("ATUS_EXPERIMENTAL_ICON_DISCOVERY"),
  outputTokenMax: positiveInteger("ATUS_EXPERIMENTAL_OUTPUT_TOKEN_MAX"),
  bashDefaultTimeoutMs: positiveInteger("ATUS_EXPERIMENTAL_BASH_DEFAULT_TIMEOUT_MS"),
  experimentalNativeLlm: bool("ATUS_EXPERIMENTAL_NATIVE_LLM"),
  experimentalWebSockets: bool("ATUS_EXPERIMENTAL_WEBSOCKETS"),
  client: Config.string("ATUS_CLIENT").pipe(Config.withDefault("cli")),
}) {}

export type Info = Context.Service.Shape<typeof Service>

const emptyConfigLayer = Service.defaultLayer.pipe(
  Layer.provide(ConfigProvider.layer(ConfigProvider.fromUnknown({}))),
  Layer.orDie,
)

export const layer = (overrides: Partial<Info> = {}) =>
  Layer.effect(
    Service,
    Effect.gen(function* () {
      const flags = yield* Service
      return Service.of({ ...flags, ...overrides })
    }),
  ).pipe(Layer.provide(emptyConfigLayer))

export const defaultLayer = Service.defaultLayer.pipe(Layer.orDie)

export const node = LayerNode.make(defaultLayer, [])

export * as RuntimeFlags from "./runtime-flags"
import { LayerNode } from "@open-for-atus/core/effect/layer-node"
