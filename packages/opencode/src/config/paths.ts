export * as ConfigPaths from "./paths"

import path from "path"
import { Flag } from "@open-for-atus/core/flag/flag"
import { Global } from "@open-for-atus/core/global"
import { unique } from "remeda"
import * as Effect from "effect/Effect"
import { FSUtil } from "@open-for-atus/core/fs-util"

export const files = Effect.fn("ConfigPaths.projectFiles")(function* (
  name: string,
  directory: string,
  worktree?: string,
) {
  const afs = yield* FSUtil.Service
  return (yield* afs.up({
    targets: [`${name}.jsonc`, `${name}.json`],
    start: directory,
    stop: worktree,
  })).toReversed()
})

export const directories = Effect.fn("ConfigPaths.directories")(function* (directory: string, worktree?: string) {
  const afs = yield* FSUtil.Service
  return unique([
    Global.Path.config,
    ...(!Flag.ATUS_DISABLE_PROJECT_CONFIG
      ? yield* afs.up({
          targets: [".open-for-atus"],
          start: directory,
          stop: worktree,
        })
      : []),
    ...(yield* afs.up({
      targets: [".open-for-atus"],
      start: Global.Path.home,
      stop: Global.Path.home,
    })),
    ...(Flag.ATUS_CONFIG_DIR ? [Flag.ATUS_CONFIG_DIR] : []),
  ])
})

export function fileInDirectory(dir: string, name: string) {
  return [path.join(dir, `${name}.json`), path.join(dir, `${name}.jsonc`)]
}
