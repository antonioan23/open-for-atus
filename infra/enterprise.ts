import { SECRET } from "./secret"
import { shortDomain } from "./stage"

const storage = new sst.cloudflare.Bucket("EnterpriseStorage")

new sst.cloudflare.x.SolidStart("Teams", {
  domain: shortDomain,
  path: "packages/enterprise",
  buildCommand: "bun run build:cloudflare",
  environment: {
    ATUS_STORAGE_ADAPTER: "r2",
    ATUS_STORAGE_ACCOUNT_ID: sst.cloudflare.DEFAULT_ACCOUNT_ID,
    ATUS_STORAGE_ACCESS_KEY_ID: SECRET.R2AccessKey.value,
    ATUS_STORAGE_SECRET_ACCESS_KEY: SECRET.R2SecretKey.value,
    ATUS_STORAGE_BUCKET: storage.name,
  },
})
