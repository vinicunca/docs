# Package → docs map

What each package's docs are built from, and the steps to update them after a release. Headings are the package IDs that `.github/workflows/package-release.yml` uses, so a release PR links to `PACKAGES.md#<id>`.

Package repos are checked out next to this one (`../akar`, `../perkakas`, …). Their tags are `v<version>`, except Taman (`<package>@<version>`).

## Release flow

The same flow for every package except Taman and Windows Dev, which have their own steps in their sections.

1. **Release the package.** Run the release command in its repo (see its section). The tag publishes to npm.
2. **Start the docs PR.** Run this in this repo:
   ```bash
   gh workflow run package-release.yml -f package=<id> -f tag=v<version>
   ```
   Once a package repo notifies this repo on release (see [Automatic release PRs](#automatic-release-prs)), this step happens on its own.
3. **Wait for the PR** `package-release/<id>-<version>`. The workflow waits for the version on npm, bumps the pin in `pnpm-workspace.yaml`, regenerates the package's data (Akar, Perkakas), and opens the PR. The description lists the commits since the old version and the package's check output.
4. **Check out the branch:**
   ```bash
   git fetch && git switch package-release/<id>-<version> && pnpm install
   ```
5. **Update the docs** for every user-facing change, following the package's section. The commit list in the PR description tells you what changed; the code is in `git -C ../<repo> diff v<old>..v<new> -- <source dir>`.
6. **Preview** with `pnpm dev` (if it runs out of memory, use `NODE_OPTIONS=--max-old-space-size=8192 pnpm dev`). Open each changed page and its raw Markdown at `/raw/<path>.md`.
7. **Merge the PR.** The push to `main` builds and deploys the site (`release.yml`).

The update is done when every user-facing change in the commit list is documented or named in the PR description as needing no docs, and the package's check (if it has one) passes.

**For every package:** the skill lives in `skills/<skill>/` (`SKILL.md` + `references/`) and is served at `/.well-known/skills/`. Update it for API changes, and update any version number its references mention. A data-driven MDC component also needs a Markdown expansion in `server/plugins/<id>-markdown.ts`, or its raw page shows an empty tag.

## akar

- **npm / repo:** `akar` · `../akar`, source in `packages/core/src`
- **Release:** `pnpm release` in `../akar` (bumpp: bumps, commits, tags, pushes)
- **Generated:** `app/data/akar-meta.json` (committed): props, emits, slots and methods of every component, rendered by `:akar-api{name="…"}` and expanded in `server/plugins/akar-markdown.ts`. Built from Akar's **source at the release tag**, because the npm package ships no `.vue` files. The release workflow regenerates it. To do it locally, run `pnpm akar:meta`: it extracts the tag of the installed version from `../akar` (`$AKAR_SOURCE`), installs it in a temp folder, and writes the JSON with that `version` and `commit`.
- **Check:** `pnpm akar:check [--base <ref>]` (default base `main`) prints the API changes since the base and the coverage gaps: components with no `:akar-api` on any page, `:akar-api` names with no metadata, and `:akar-preview` names with no demo. It exits with 1 while a gap remains. A component documented on purpose without its own table goes in `IGNORED` in `scripts/akar-docs-check.mjs`, with the reason.
- **Hand-written:** `content/akar/**` (ported from Reka UI; keep the MIT attribution on the overview introduction page) · demos in `app/components/content/akar/demo/<Name>/AkarDemo<Name>.vue` + `styles.css` (the page and its raw Markdown both read these files) · `skills/akar/**`

The `:akar-api` tables update on their own. Work through the API changes list in the PR description:

| Change in Akar | Update in the docs |
| --- | --- |
| A prop, emit or slot changes behavior | Usage text and examples in `content/akar/3.components/<name>.md` |
| New data attributes, keyboard keys or CSS variables | The `::akar-data-attributes`, `::akar-keyboard` or `::akar-css-variables` blocks in that page |
| New part of an existing component | Another `:akar-api{name="<Part>"}` in its page |
| New component | A new `content/akar/3.components/<name>.md` (model: `editable.md`, a `:akar-preview` then one `:akar-api` per part), a demo folder, and a line in `3.components/0.index.md` |

Done when `pnpm akar:check --base main` exits with 0.

## pohon

- **npm / repo:** `pohon-ui` · `../pohon`, source in `src/runtime/components`, `src/runtime/composables` and `src/theme`
- **Release:** `pnpm release` in `../pohon` (release-it)
- **Generated (live):** props, slots and emits come from `nuxt-component-meta` reading `node_modules/pohon-ui` at build. Theme tables come from `#build/ui`. The component changelog is fetched from GitHub at build.
- **Hand-written:** `content/pohon/**` · examples in `app/components/content/examples/<component>/<Name>Example.vue`, used as `:component-example{name="<name>-example"}` · `skills/pohon-ui/**` (`references/components.md` lists every component)

| Change in Pohon | Update in the docs |
| --- | --- |
| A prop changes behavior, or a new variant | Usage sections and `::component-code` blocks in `content/pohon/2.components/<name>.md` |
| A new prop whose type renders wrong or too long in the props table | An entry in `componentMeta.overrides` in `nuxt.config.ts` |
| New component | A new `content/pohon/2.components/<name>.md` with `category` frontmatter (categories are in `app/utils/packages.ts`), ending with `:component-props`, `:component-slots`, `:component-theme` and `:component-changelog` (model: `button.md`), examples if needed, and a line in `references/components.md` of the skill |
| New composable | A page in `content/pohon/3.composables/` |

Pohon builds on Akar: a Pohon release that bumps Akar may change behavior that Pohon passes through.

## perkakas

- **npm / repo:** `@vinicunca/perkakas` · `../perkakas`, source in `src/`
- **Release:** `pnpm release` in `../perkakas` (bumpp)
- **Generated:** `app/data/perkakas-functions.json` (committed): every function's signature, examples and category, rendered on `content/perkakas/2.functions` and expanded in `server/plugins/perkakas-markdown.ts`. The release workflow regenerates it. To do it locally, run `pnpm perkakas:functions`: TypeDoc reads the checkout in `$PERKAKAS_SOURCE` (default `../perkakas`), which must have the tag of the **installed** version, `src/` unchanged from that tag, and its own `node_modules` installed.
- **Check:** `pnpm perkakas:check [--base <ref>]` (default base `main`) lists the functions added, removed or changed since the base.
- **Hand-written:** `content/perkakas/1.getting-started` · `content/perkakas/3.migrate` (lodash, Ramda, Just and Remeda mapping tables) · `skills/perkakas/**` (`references/functions.md` lists every function)

The functions page updates on its own. For each item in the check output:

- **New function:** add it to `references/functions.md` in the skill. If it replaces a lodash, Ramda or Just function that a mapping table in `3.migrate` marks as missing, update that row.
- **Removed or renamed function:** remove or rename it in the skill and the mapping tables.
- **Changed signature:** check the examples in getting started and the skill.

## eslint

- **npm / repo:** `@vinicunca/eslint-config` · `../eslint-config`, options in `src/types.ts`, configs in `src/configs/`
- **Release:** `pnpm release` in `../eslint-config` (bumpp)
- **Generated:** none. Options, defaults and rules are all written by hand.
- **Hand-written:** `content/eslint/**` · `skills/eslint-config/**` (`references/options.md`, `references/style-rules.md`)

| Change in the config | Update in the docs |
| --- | --- |
| Option added, removed or default changed in `src/types.ts` | `content/eslint/2.configuration/2.options.md` and `references/options.md` of the skill |
| New framework or formatter support | `3.frameworks.md` or `4.formatters.md` in `content/eslint/2.configuration/` |
| Style rule changed in `src/configs/` | `references/style-rules.md` of the skill, and `3.guides/2.differences-from-antfu.md` if it changes how the config differs |
| Breaking change | `3.guides/3.migrating.md` |

## unocss-preset

- **npm / repo:** `@vinicunca/unocss-preset` · `../unocss-preset-vinicunca`, options in `src/types.ts`, presets in `src/presets/`
- **Release:** `pnpm release` in `../unocss-preset-vinicunca` (bumpp)
- **Generated (live):** demos render with the installed preset.
- **Check:** `pnpm check:docs` (`scripts/check-unocss-preset-docs.mjs`) confirms that every utility class in `content/unocss-preset` still generates CSS. The release workflow runs it and puts the result in the PR description. A class documented on purpose that generates no CSS goes in `IGNORED` in the script, with the reason.
- **Hand-written:** `content/unocss-preset/**` · `app/components/content/unocss-preset/` and `app/components/content/docs-fluid-*.vue` · `skills/unocss-preset/**` (one reference per preset, plus `options.md`)

| Change in the preset | Update in the docs |
| --- | --- |
| Option added, removed or default changed in `src/types.ts` | `content/unocss-preset/1.getting-started/3.options.md` and `references/options.md` of the skill |
| Theme change | `1.getting-started/2.theme.md` |
| Utility added, removed or renamed in `src/presets/<preset>` | The preset's section (`2.animations`, `3.fluid`, `4.scrollbar`, `5.magic-css`) and its reference in the skill |

Done when `pnpm check:docs` passes.

## unocss-variants

- **npm / repo:** `unocss-variants` · `../unocss-variants` (GitHub: `praburangki/unocss-variants`), API in `src/index.ts` and `src/types.ts`
- **Release:** `pnpm release` in `../unocss-variants` (bumpp)
- **Generated (live):** the `Uv*.vue` demos in `app/components/content/unocss-variants/` import the installed package.
- **Hand-written:** `content/unocss-variants/**` · `skills/unocss-variants/**`

| Change in the package | Update in the docs |
| --- | --- |
| Export, option or type added, removed or changed | `content/unocss-variants/4.api/1.index.md` and the skill |
| Behavior change (slots, compound variants, merging) | The matching page in `2.concepts` and its demo |
| Breaking change | `references/migration.md` of the skill |

## taman

- **npm / repo:** `create-taman` and the `@vinicunca/taman-*` packages · `../taman` (monorepo, `packages/*`)
- **Release:** changesets. Merging the "Version Packages" PR in `../taman` publishes. Tags are `<package>@<version>`.
- Not a dependency of this repo: there is no pin, no version badge, and no release workflow. Start the docs update yourself.
- **Hand-written:** `content/taman/**` (one page per package in `3.packages`) · `skills/taman/**`

Steps:

1. Create a branch here, for example `docs/taman-<version>`.
2. List the changes: `git -C ../taman log --oneline <package>@<old>..<package>@<new> -- packages/<package>`, or read the package's `CHANGELOG.md`.
3. Update the package's page in `content/taman/3.packages/`, plus getting started and the guides when the CLI (`create-taman`) or the project template changes, and the skill.
4. Preview, open a PR, and merge.

## windows-dev

- No package. This repo is the only source.
- **Hand-written:** `content/windows-dev/**` · `skills/windows-dev/**`

Edit the pages and the skill on a branch, preview, and merge.

## Automatic release PRs

Step 2 of the release flow runs on its own when the package's release workflow sends `docs-package-release` to this repo. Status today:

| Repo | Notify job | Works |
| --- | --- | --- |
| `vinicunca/akar` | yes | no: only runs for `v2.0.*` tags (`if: startsWith(github.ref, 'refs/tags/v2.0.')`), and no token |
| `vinicunca/unocss-preset-vinicunca` | yes | no: no token, so the step is skipped |
| `vinicunca/pohon`, `vinicunca/perkakas`, `vinicunca/eslint-config`, `praburangki/unocss-variants` | no | no |

To turn it on:

1. **Create a token** that can send the event: a fine-grained personal access token with access to `vinicunca/docs` only, and **Contents: Read and write** permission.
2. **Add it as `DOCS_DISPATCH_TOKEN`** to each package repo: `gh secret set DOCS_DISPATCH_TOKEN -R <repo>`. For the `vinicunca` repos, one organization secret works too. `praburangki/unocss-variants` needs its own.
3. **In Akar's `.github/workflows/release.yaml`,** change the `notify-docs` condition to `startsWith(github.ref, 'refs/tags/v')`.
4. **Add this job** to the release workflow of Pohon, Perkakas, ESLint Config and UnoCSS Variants. Change `--arg package` to the package's ID (`pohon`, `perkakas`, `eslint`, `unocss-variants`) and `needs` to the job that publishes (`publish` in Pohon, `release` in the others):
   ```yaml
   notify-docs:
     needs: release
     runs-on: ubuntu-latest
     env:
       GH_TOKEN: ${{ secrets.DOCS_DISPATCH_TOKEN }}
     steps:
       - name: Request tagged docs import
         if: env.GH_TOKEN != ''
         env:
           RELEASE_TAG: ${{ github.ref_name }}
         run: |
           jq -n --arg package pohon --arg tag "$RELEASE_TAG" \
             '{event_type: "docs-package-release", client_payload: {package: $package, tag: $tag}}' \
             | gh api repos/vinicunca/docs/dispatches --method POST --input -
   ```
