import { Config } from "effect"

export function truthy(key: string) {
  const value = process.env[key]?.toLowerCase()
  return value === "true" || value === "1"
}

const copy = process.env["ATUS_EXPERIMENTAL_DISABLE_COPY_ON_SELECT"]
const fff = process.env["ATUS_DISABLE_FFF"]

function enabledByExperimental(key: string) {
  return process.env[key] === undefined ? truthy("ATUS_EXPERIMENTAL") : truthy(key)
}

export const Flag = {
  OTEL_EXPORTER_OTLP_ENDPOINT: process.env["OTEL_EXPORTER_OTLP_ENDPOINT"],
  OTEL_EXPORTER_OTLP_HEADERS: process.env["OTEL_EXPORTER_OTLP_HEADERS"],

  ATUS_AUTO_HEAP_SNAPSHOT: truthy("ATUS_AUTO_HEAP_SNAPSHOT"),
  ATUS_GIT_BASH_PATH: process.env["ATUS_GIT_BASH_PATH"],
  ATUS_CONFIG: process.env["ATUS_CONFIG"],
  ATUS_CONFIG_CONTENT: process.env["ATUS_CONFIG_CONTENT"],
  ATUS_DISABLE_AUTOUPDATE: truthy("ATUS_DISABLE_AUTOUPDATE"),
  ATUS_ALWAYS_NOTIFY_UPDATE: truthy("ATUS_ALWAYS_NOTIFY_UPDATE"),
  ATUS_DISABLE_PRUNE: truthy("ATUS_DISABLE_PRUNE"),
  ATUS_DISABLE_TERMINAL_TITLE: truthy("ATUS_DISABLE_TERMINAL_TITLE"),
  ATUS_SHOW_TTFD: truthy("ATUS_SHOW_TTFD"),
  ATUS_DISABLE_AUTOCOMPACT: truthy("ATUS_DISABLE_AUTOCOMPACT"),
  ATUS_DISABLE_MODELS_FETCH: truthy("ATUS_DISABLE_MODELS_FETCH"),
  ATUS_DISABLE_MOUSE: truthy("ATUS_DISABLE_MOUSE"),
  ATUS_FAKE_VCS: process.env["ATUS_FAKE_VCS"],
  ATUS_SERVER_PASSWORD: process.env["ATUS_SERVER_PASSWORD"],
  ATUS_SERVER_USERNAME: process.env["ATUS_SERVER_USERNAME"],
  ATUS_DISABLE_FFF: fff === undefined ? process.platform === "win32" : truthy("ATUS_DISABLE_FFF"),

  // Experimental
  ATUS_EXPERIMENTAL_FILEWATCHER: Config.boolean("ATUS_EXPERIMENTAL_FILEWATCHER").pipe(
    Config.withDefault(false),
  ),
  ATUS_EXPERIMENTAL_DISABLE_FILEWATCHER: Config.boolean("ATUS_EXPERIMENTAL_DISABLE_FILEWATCHER").pipe(
    Config.withDefault(false),
  ),
  ATUS_EXPERIMENTAL_DISABLE_COPY_ON_SELECT:
    copy === undefined ? process.platform === "win32" : truthy("ATUS_EXPERIMENTAL_DISABLE_COPY_ON_SELECT"),
  ATUS_MODELS_URL: process.env["ATUS_MODELS_URL"],
  ATUS_MODELS_PATH: process.env["ATUS_MODELS_PATH"],
  ATUS_DB: process.env["ATUS_DB"],

  ATUS_WORKSPACE_ID: process.env["ATUS_WORKSPACE_ID"],
  ATUS_EXPERIMENTAL_WORKSPACES: enabledByExperimental("ATUS_EXPERIMENTAL_WORKSPACES"),

  // Evaluated at access time (not module load) because tests, the CLI, and
  // external tooling set these env vars at runtime.
  get ATUS_DISABLE_PROJECT_CONFIG() {
    return truthy("ATUS_DISABLE_PROJECT_CONFIG")
  },
  get ATUS_EXPERIMENTAL_REFERENCES() {
    return enabledByExperimental("ATUS_EXPERIMENTAL_REFERENCES")
  },
  get ATUS_TUI_CONFIG() {
    return process.env["ATUS_TUI_CONFIG"]
  },
  get ATUS_CONFIG_DIR() {
    return process.env["ATUS_CONFIG_DIR"]
  },
  get ATUS_PURE() {
    return truthy("ATUS_PURE")
  },
  get ATUS_PERMISSION() {
    return process.env["ATUS_PERMISSION"]
  },
  get ATUS_PLUGIN_META_FILE() {
    return process.env["ATUS_PLUGIN_META_FILE"]
  },
  get ATUS_CLIENT() {
    return process.env["ATUS_CLIENT"] ?? "cli"
  },
}
