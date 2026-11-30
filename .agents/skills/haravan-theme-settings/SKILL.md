---
name: haravan-theme-settings
description: Create, edit, audit and repair Haravan theme settings v2 (config/settings_schema.json + settings_data.json). Use when adding or changing a merchant setting, a group or header, a section's settings, setting-id annotations on storefront text/images, or when validating settings before commit.
---

# Haravan Theme Settings v2

Authority: `guides/settings-v2-guide.md` (structure, types, ids, labels, Liquid, `setting-id`, tools). Read it fully
before changing settings. Feature contracts (fixed keys and locations): `guides/core-features.md`.

## Rules

- Source of truth is `config/settings_schema.json` + `config/settings_data.json`. Never edit `config/settings.html`
  (kept only as shipped in `base-theme/`) and never treat it as a source.
- Every tool takes `--theme=<theme folder>`; default `base-theme`, new themes `themes/<slug>/theme`.
- Group order and naming: guide §2.1; multi-section pages `N.x. <Page> - <Section>` (§2.2).
- Headers: number = level (`2.` level 1, `2.1.` level 2, max 3); general headers (`Cài đặt chung`, `Thiết lập chung`,
  `Cấu hình chung`) carry no number; no empty parent headers. `settings-validate --write` renumbers — write the
  correct number of segments, values are recomputed.
- Ids: `snake_case` by domain, no `fox_` prefix, images without file extension (`slide_1_d_image`).
- Images: `image_picker` → Liquid reads `settings[id]` via `render-img` with the id; never `asset_url` for setting images.
- Checkbox read directly (`{% if settings.x %}`); default-on via `"default": true`.
- Never add a setting that asks the merchant to type an icon / sprite id (`guides/icon-guide.md`).
- Storefront text / images editable in settings carry `setting-id` + `setting-type` (guide §6).

## Workflow

1. Edit the schema (new group content: `settings-replace-group` with a definition in the theme's `groups/` folder).
2. Use the setting in Liquid; annotate: `node scripts/settings-annotate-text.mjs --theme=… --write`, review `git diff`,
   annotate the `remaining` real text by hand.
3. `node scripts/settings-validate.mjs --theme=… --write` (adds data keys from `default`, renumbers headers).
4. `node scripts/settings-validate.mjs --theme=…` must be clean; `npm test` passes.
5. Report changed ids and groups; removing a key that exists on a live store loses merchant data — ask first.
