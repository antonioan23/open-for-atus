import path from "path"
import { describe, expect } from "bun:test"
import { Effect, Layer } from "effect"
import { Catalog } from "@open-for-atus/core/catalog"
import { Connector } from "@open-for-atus/core/connector"
import { Credential } from "@open-for-atus/core/credential"
import { Database } from "@open-for-atus/core/database/database"
import { EventV2 } from "@open-for-atus/core/event"
import { Flag } from "@open-for-atus/core/flag/flag"
import { Location } from "@open-for-atus/core/location"
import { ModelsDev } from "@open-for-atus/core/models-dev"
import { PluginV2 } from "@open-for-atus/core/plugin"
import { ModelsDevPlugin } from "@open-for-atus/core/plugin/models-dev"
import { Policy } from "@open-for-atus/core/policy"
import { AbsolutePath } from "@open-for-atus/core/schema"
import { location } from "../fixture/location"
import { testEffect } from "../lib/effect"

const events = EventV2.defaultLayer
const locationLayer = Layer.succeed(
  Location.Service,
  Location.Service.of(location({ directory: AbsolutePath.make(import.meta.dir) })),
)
const plugins = PluginV2.layer.pipe(Layer.provide(events))
const policy = Policy.layer.pipe(Layer.provide(locationLayer))
const credentials = Credential.layer.pipe(Layer.provide(Database.layerFromPath(":memory:")), Layer.provide(events))
const catalog = Catalog.layer.pipe(Layer.provide(Layer.mergeAll(events, locationLayer, plugins, policy, credentials)))
const connectors = Connector.locationLayer.pipe(Layer.provide(credentials), Layer.provide(events))
const layer = Layer.mergeAll(catalog, connectors, credentials, events, locationLayer, plugins)
const it = testEffect(layer)

describe("ModelsDevPlugin", () => {
  it.effect("registers key connectors for providers with environment variables", () =>
    Effect.acquireUseRelease(
      Effect.sync(() => {
        const previous = {
          path: Flag.ATUS_MODELS_PATH,
          disabled: Flag.ATUS_DISABLE_MODELS_FETCH,
        }
        Flag.ATUS_MODELS_PATH = path.join(import.meta.dir, "fixtures", "models-dev.json")
        Flag.ATUS_DISABLE_MODELS_FETCH = true
        return previous
      }),
      () =>
        Effect.gen(function* () {
          yield* ModelsDevPlugin.effect
          const connectors = yield* Connector.Service
          expect(yield* connectors.list()).toEqual([
            new Connector.Info({
              id: Connector.ID.make("acme"),
              name: "Acme",
              methods: [
                new Connector.KeyMethod({ id: Connector.MethodID.make("api-key"), type: "key", label: "API Key" }),
              ],
            }),
          ])
        }).pipe(Effect.provide(ModelsDev.defaultLayer)),
      (previous) =>
        Effect.sync(() => {
          Flag.ATUS_MODELS_PATH = previous.path
          Flag.ATUS_DISABLE_MODELS_FETCH = previous.disabled
        }),
    ),
  )
})
