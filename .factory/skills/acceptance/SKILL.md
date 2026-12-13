---
name: acceptance
description: How to validate a change to StylesUI, a React component library, against the Storybook the factory started.
---

# Acceptance: StylesUI

StylesUI is a React component library. It has no app of its own: the app at the URL in your instructions is its Storybook (`storybook dev`), which renders every story in `src/**/*.stories.tsx` and the guides in `src/**/*.mdx`. Read `AGENTS.md` in the worktree for the architecture, the conventions a component follows and the accessibility rules; this skill only says how to check a change against them.

## Opening a story

Story ids come from the story file's `title` and the export name, in kebab case: `title: "Actions/Button"` with `export const Primary` is `actions-button--primary`, and the file's docs page is `actions-button--docs`. `<app URL>/index.json` lists every id.

- A story on its own, without Storybook's UI: `<app URL>/iframe.html?id=<id>&viewMode=story`. Use this for screenshots and for checks in a browser.
- The docs page: `<app URL>/iframe.html?id=<title>--docs&viewMode=docs`. It shows the component's JSDoc, the prop table and every story.
- In the full UI: `<app URL>/?path=/story/<id>`.

Every story renders in a `Theme` island set by three globals, which you can put in the URL as `&globals=theme:playful;mode:dark;palette:dusk`:

- `theme`: `default` or `playful`.
- `mode`: `system`, `light` or `dark`.
- `palette`: `theme` (the theme's own palette), or one of `bright`, `pop`, `mist`, `paper` and `dusk` (`paletteNames` in `src/styles/tokenSource.ts`).

For a criterion a user can see, look at it in both modes and both themes, since the story tests run in each of the four. On a docs page the document stays light and default; check a story in its own iframe for the other combinations.

## What a new component comes with

A component lives in `src/components/<Name>/` with `<Name>.tsx`, `<Name>.module.css`, `<Name>.test.tsx`, `<Name>.stories.tsx` and `index.ts`, and is re-exported from `src/index.ts`. Check that the change also:

- gives every story export a JSDoc comment, and the component a JSDoc description (the docs page shows both);
- adds an interactive component's `KeyboardInteraction` story, whose play function checks tab order, visible focus with `focusRingContrast(...) >= 3`, keyboard activation and the ARIA states of its WAI-ARIA pattern;
- sets `a11y: { test: "error" }` in the story file's meta when its stories have no axe violations;
- adds a fixed-element component to `settings.jsx-a11y.components` in `.oxlintrc.json`;
- updates `AGENTS.md`'s architecture notes, and the README's token list when it reads a new `--sui-` component token.

These are the repo's conventions, not the issue's criteria: one that is missing is a note in your summary unless a criterion rests on it.

## Run the checks

From the worktree root:

```sh
pnpm lint
pnpm format:check
pnpm typecheck
pnpm test:unit
```

The story tests run each story's play function and an axe check in headless Chromium, once per mode and theme (four Vitest projects). The setup commands installed Chromium. Run the story file the change touches, or every story with `pnpm test:storybook` (a few minutes):

```sh
pnpm test:storybook src/components/<Name>/<Name>.stories.tsx
```

A single unit test file is `pnpm test:unit src/components/<Name>/<Name>.test.tsx`. The story tests start their own Vite server and don't use the app you were given, so they can run while it does. Chromium is the only browser they run in: say so if a criterion is about Firefox or Safari.

`pnpm build` checks the package builds; run it when the change touches `vite.config.ts`, `package.json`, `src/index.ts` or the styles in `src/styles/`. It writes `dist/`, which is ignored.

## Exploratory checks

For each criterion a user can see, open the story in a browser against the app URL and check it yourself, with the keyboard as well as the pointer for an interactive component: Tab to it, see the focus ring, and use the keys its pattern defines. Don't rest only on the committed tests. Overlays (`Popover`, `Tooltip`, menus, `Combobox`) use the Popover API and CSS anchor positioning, so check them in the browser rather than trusting jsdom.

Save a screenshot of each screen your evidence rests on in the artifacts folder your instructions name, with a file name that says what it shows and which theme and mode it is in, and name the file in your evidence.
