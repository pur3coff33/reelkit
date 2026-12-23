// `.state/` holds render bundles (copies of app folders, tests included) and app state: never test it.
import { configDefaults, defineConfig } from "vitest/config";

export default defineConfig({ test: { exclude: [...configDefaults.exclude, "**/.state/**"] } });
