import { run as runTui, type TuiInput } from "@open-for-atus/tui"
import { Global } from "@open-for-atus/core/global"
import { Effect } from "effect"

export function run(input: TuiInput) {
  return runTui(input).pipe(Effect.provide(Global.defaultLayer))
}
