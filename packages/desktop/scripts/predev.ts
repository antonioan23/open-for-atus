import { $ } from "bun"

await $`bun ./scripts/copy-icons.ts ${process.env.ATUS_CHANNEL ?? "dev"}`

await $`cd ../open-for-atus && bun script/build-node.ts`
