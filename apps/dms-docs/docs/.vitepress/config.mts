// VitePress auto-loads config from <root>/.vitepress/config.* — the build root
// is apps/dms-docs/docs, so re-export the canonical config one level up.
// .mts (not .ts): vitepress is ESM-only and this repo has no "type": "module",
// so a .ts config would be bundled as CJS and fail on `require('vitepress')`.
export { default } from '../../vitepress.config';
