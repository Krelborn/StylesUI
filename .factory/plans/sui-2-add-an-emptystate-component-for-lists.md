# Plan: EmptyState component (SUI-2)

## Summary

Add `EmptyState`, a fixed-element component that renders a `div` and takes a required `title` and an optional
`description` and `action`. With only a title it renders a single line of muted body text, styled the same as
`<Text as="p" tone="muted">`, so it can replace the plain "nothing here" messages apps write today. With a description
or an action, the title becomes a bold first line in the heading font, the description sits below it in muted text, and
the action goes last.

The repo currently documents the opposite decision. `src/docs/Composition.mdx` (§ Empty states) says "StylesUI has no
empty-state component, because the layout components already make one" and embeds `src/docs/EmptyState.stories.tsx`
(`Examples/Empty state`), which builds one from `Heading`, `Text`, `Stack`, `Center` and `Cover`. This PR rewrites that
section and converts those example stories to the new component. It does not add a second, competing recipe.

Out of scope, as the issue says: icons and illustrations, and the factory dashboard.

## Acceptance criteria

1. **EmptyState is exported from the package and takes a title, an optional description and an optional action.**
   - **How it's met:**
     - `src/components/EmptyState/EmptyState.tsx` exports `EmptyState` and `EmptyStateProps`.
     - `src/components/EmptyState/index.ts` re-exports them.
     - `src/index.ts` exports both, in alphabetical place after `Divider`.
     - `title: ReactNode` is required; `description?: ReactNode` and `action?: ReactNode` are optional.
   - **How it's checked:**
     - Unit tests in `EmptyState.test.tsx` render each prop.
     - Type tests use `// @ts-expect-error`: `title` is required, and `as` and `children` are rejected. `pnpm typecheck`
       enforces them.
     - `pnpm build` confirms that the emitted `index.js` re-exports it, and that the emitted `EmptyState.js` imports an
       `EmptyState.css`.

2. **With only a title it renders one line of muted text, so it can replace today's plain messages.**
   - **How it's met:**
     - With no description and no action (judged with `hasContent`, so `null`, `false`, `""` and empty fragments count
       as absent), the root carries no `data-detailed` attribute.
     - The title is then the root's only child, in `--sui-color-text-muted` (fallback `#4b5563`), at
       `--sui-font-size-md`, `--sui-font-weight-regular` and `--sui-line-height-normal`, in the body font. These are the
       values a muted `Text` gets.
     - The root adds no box of its own: no padding, border, margin, background, minimum size or alignment. It sets no
       `text-align`, so it sits exactly where the plain text sat.
     - The title is not a heading, so it adds nothing to the page outline.
   - **How it's checked:**
     - Unit tests: no `data-detailed` with a title alone, or with each empty value of `description` and `action`; no
       `heading` role; no native `title` attribute.
     - The `TitleOnly` story's play function, run in all four storybook projects, checks:
       - the title's colour `isSameColor` as `var(--sui-color-text-muted)`;
       - its font size equals `resolvedLength(title, "var(--sui-font-size-md)")`;
       - its height is one computed `line-height` (within 1px);
       - the root's height equals the title's, with zero padding and border;
       - `textContrast(title) >= 4.5`.

3. **It has a Storybook story for each form: title only, with description, with action.**
   - **How it's met:** `src/components/EmptyState/EmptyState.stories.tsx` (`title: "Feedback/EmptyState"`) has
     `TitleOnly`, `WithDescription` and `WithAction`, each with a JSDoc comment, plus a small `LongText` story.
   - **How it's checked:** `pnpm test:storybook src/components/EmptyState/EmptyState.stories.tsx` runs every story's play
     function and axe check. Exploratory: open `feedback-emptystate--title-only`, `--with-description` and
     `--with-action` in the factory's Storybook.

4. **It renders correctly in every theme and mode the story tests run.**
   - **How it's met:**
     - Only existing semantic tokens are used, each with a literal fallback.
     - No new colour pairings: `text-muted` on `background` and on `surface` is already asserted in
       `src/styles/Contrast.stories.tsx`.
     - The detailed title inherits the surrounding text colour, as `Heading` does.
   - **How it's checked:**
     - The story file's meta sets `parameters.a11y.test: "error"`.
     - Every story's play function asserts `textContrast >= 4.5` on each text part.
     - All of this runs in the four projects `storybook-{light,dark}-{default,playful}` (`pnpm test:storybook <file>`
       runs them all).
     - Exploratory: view each story with `&globals=theme:playful;mode:dark` and the other three combinations.

## Approach

### API (`src/components/EmptyState/EmptyState.tsx`)

```tsx
/**
 * Props for `EmptyState`: its own props plus every native div prop
 */
export interface EmptyStateProps
  extends Omit<BoxProps<"div">, "as" | "children" | "dangerouslySetInnerHTML" | "title"> {
  /**
   * The next step, such as a `Button` or a `Link`, shown below the description
   */
  action?: ReactNode;

  /**
   * A sentence of muted text below the title, saying why there is nothing here or what to do about it
   */
  description?: ReactNode;

  /**
   * What is missing, such as "No pull requests yet". On its own it is one line of muted text; with a description or an
   * action it is a bold first line. It is text rather than a heading, so it does not add to the page's outline: with a
   * description or an action, pass a `Heading` with `size="lg"` to put it there, which looks the same. It replaces the
   * native `title` attribute, so it never reaches the DOM as one.
   */
  title: ReactNode;
}
```

Rendering, through `Box` as `Alert` does:

```tsx
export function EmptyState({ action, className, description, title, ...rest }: EmptyStateProps): JSX.Element {
  const hasAction = hasContent(action);
  const hasDescription = hasContent(description);

  return (
    <Box
      {...rest}
      className={clsx(styles.emptyState, className)}
      data-detailed={hasAction || hasDescription ? "" : undefined}
    >
      <Box className={styles.title}>{title}</Box>
      {hasDescription ? <Box className={styles.description}>{description}</Box> : null}
      {hasAction ? <Box className={styles.action}>{action}</Box> : null}
    </Box>
  );
}
```

- Fixed element: `div`, with no `as`, like `Alert`.
- `children` and `dangerouslySetInnerHTML` are omitted because the three props are the content. `title` is omitted from
  the native props and redeclared as a `ReactNode`, as `Alert` and `AccordionItem` do.
- The parts are `div`s rather than `p`s, as in `Alert` and `Field`, because each slot takes any `ReactNode`, and a
  `Heading` passed as `title` must not end up inside a `p`.
- `data-detailed` follows the `data-intrinsic={intrinsic ? "" : undefined}` precedent in `Center`.
- There is no role, so it is read in place, like `Alert`. The JSDoc says that an empty state that appears after a filter
  changes can sit inside a rendered `aria-live="polite"` region, which is the wording `Alert` uses.
- The component JSDoc has `@example`s for the title-only, the description and the action forms, which
  `src/docs/componentDescription.ts` renders on the docs page.

### Styles (`EmptyState.module.css`)

No new `--sui-` tokens are declared or read, so the README token list doesn't change. Each `var()` has a literal fallback
copied from `Text` and `Heading`.

```css
.emptyState {
  font-family: var(--sui-font-body, system-ui, sans-serif);
  font-size: var(--sui-font-size-md, 1rem);
  font-weight: var(--sui-font-weight-regular, 400);
  line-height: var(--sui-line-height-normal, 1.5);
  overflow-wrap: anywhere;
}

.title,
.description {
  color: var(--sui-color-text-muted, #4b5563);
}

/* With more than a title, the title reads as Heading size="lg", so a Heading passed as the title looks the same */
.emptyState[data-detailed] .title {
  color: inherit;
  font-family: var(--sui-font-heading, system-ui, sans-serif);
  font-size: var(--sui-font-size-lg, 1.125rem);
  font-weight: var(--sui-font-weight-bold, 700);
  line-height: var(--sui-line-height-tight, 1.25);
}

.description {
  margin-block-start: var(--sui-space-2, 0.5rem);
}

.action {
  margin-block-start: var(--sui-space-4, 1rem);
}
```

- The layout is block flow, not flex, and the component sets no `text-align`. It takes the alignment of its container,
  and a container with `text-align: center` centres the title, the description and an inline-flex `Button`.
- Centring in a pane stays composition: `Cover` and `Center`, as the guide already shows. The component doesn't cap its
  own width either, which `Center width="prose"` does. This keeps AC 2's drop-in promise and gives all three forms the
  same alignment rule.
- `docs/standards/comments.md` applies to CSS too, so the builder keeps the one comment above only if a stranger would
  need it, and adds no others.
- The root sets no `margin`: a `div` has none, and `Prose`'s flow rules match raw elements, not a component's `div`.

### Documentation that changes because the decision reverses

- **`src/docs/Composition.mdx`, § Empty states:**
  - Replace "StylesUI has no empty-state component…" with `EmptyState` and its three forms.
  - To centre it in a pane, keep the recipe: `Cover minimumHeight="100%"`, then `Center intrinsic={true}` with
    `width="prose"` and `textAlign: "center"`, around an `EmptyState` instead of the `Stack`, `Heading` and `Text`.
  - Replace the heading-level paragraph: the title is not a heading, and to put a detailed empty state's title in the
    outline you pass `<Heading level={n} size="lg">` as `title`. A title-only empty state is the plain muted line, so it
    takes text, not a `Heading`.
  - Keep `<Canvas of={EmptyStateStories.WithAction} />` and `<Canvas of={EmptyStateStories.NoResults} />`, so the
    export names in the examples file must not change.
- **`src/docs/EmptyState.stories.tsx` (`Examples/Empty state`):**
  - `WithAction` keeps the pane, `Cover` and `Center`, and renders
    `<EmptyState action={<Button>Connect a repository</Button>} description="…" title="No pull requests yet" />`.
  - `NoResults` keeps the level 2 "Search results" pane heading and renders
    `<EmptyState description="…" title={<Heading level={3} size="lg">No matches</Heading>} />`.
  - The play functions change accordingly (see step 5).

## Steps

The fallow commit gate fails a new file that nothing reachable from `src/index.ts` imports, so step 1's files are
committed together, with the export. Steps 2 and 3 are one commit: the stories fail first, and the full stylesheet makes
them pass. Run `fallow audit --format json --quiet --explain --gate-marker agent` before every commit.

### 1. Unit tests, then the component, barrel and export (one commit)

**Files:**

- `src/components/EmptyState/EmptyState.test.tsx` (new)
- `src/components/EmptyState/EmptyState.tsx` (new)
- `src/components/EmptyState/EmptyState.module.css` (new). In this step it holds only the `.emptyState` rule from
  Approach (font family, size, weight, line height and `overflow-wrap`). Step 3 adds the rest, driven by the stories.
- `src/components/EmptyState/index.ts` (new): `export { EmptyState } from "./EmptyState";` and
  `export type { EmptyStateProps } from "./EmptyState";`
- `src/index.ts`: add the two export lines after `Divider`'s.

**Tests first.** Follow `Alert.test.tsx`'s shape and the vitest-unit-testing standard: one flat `describe`, `it`
named `must … when …`, `screen` queries, exact strings, a blank line between cases, and `data-testid="empty-state"`
only where no role applies. Write them before the component and confirm they fail:

- must render a div when only a title is given (`tagName === "DIV"`, text "No saved searches");
- must have no role when none is given;
- must not render the title as a heading when one is given as text (`queryByRole("heading")` is null);
- must render a heading when a `Heading` is given as the title (`getByRole("heading", { level: 3, name: "No matches" })`);
- must not set a title attribute when a title is given (as in Alert's test);
- must not mark the empty state detailed when only a title is given (`not.toHaveAttribute("data-detailed")`);
- `it.each([undefined, null, false, "", <></>])`: must not mark it detailed when description and action are `%s`. Use a
  descriptive table so the names read, as `Alert`'s `[null, false]` icon case does;
- must render the description and mark it detailed when a description is given (`getByText`, then
  `toHaveAttribute("data-detailed", "")`);
- must render the action and mark it detailed when an action is given (`getByRole("button", { name: "Connect a
  repository" })`);
- must render the title, description and action in that order when all are given. Use
  `compareDocumentPosition` between the title text, the description text and the button, all found by queries; no
  structure traversal;
- must forward native props when they are given (`id`);
- must merge className when one is given;
- must forward ref when one is given (`createRef<HTMLDivElement>`);
- must require a title when it is missing (`// @ts-expect-error title is required`);
- must reject as when it is given (`// @ts-expect-error EmptyState always renders a div`);
- must reject children when they are given (`// @ts-expect-error the content comes from title, description and action`).

Then implement `EmptyState.tsx` as in Approach, with the component, props and JSDoc. Imports follow the typescript
standard's order: `clsx` and the `react` types, then `../../forms` (`hasContent`) and `../Box`, then `./EmptyState.module.css`.

**Check:** `pnpm test:unit src/components/EmptyState/EmptyState.test.tsx`, `pnpm typecheck`, `pnpm lint`.

### 2. Stories, written to fail against step 1's stylesheet (`src/components/EmptyState/EmptyState.stories.tsx`, new)

Unit tests don't test styling, so these stories are the tests for the CSS.

**Meta:**

- `title: "Feedback/EmptyState"`, `component: EmptyState`, `parameters: { a11y: { test: "error" } }`.
- `args: { title: "No saved searches" }`, because `title` is required. `Heading`'s meta does the same for `level` and
  `children`, so `StoryObj<typeof meta>` accepts stories that set only `render`.
- Each export has a JSDoc comment, which the docs page shows.
- Helpers come from `../../test/colorContrast` (`isSameColor`, `textContrast`, `focusRingContrast`), and
  `resolvedLength` from `../../test/choiceControl`.
- No story puts `"data-testid"` in `args`, since no story file does. A story that needs a test id spreads `args` in
  `render` and sets it in JSX.

- **`TitleOnly`**
  - Render: `(args) => <EmptyState {...args} data-testid="empty-state" />`, using the meta's title. The JSDoc says it
    renders as the muted line it replaces.
  - Play asserts:
    - `isSameColor(title, getComputedStyle(title).color, "var(--sui-color-text-muted)")`;
    - font size equals `resolvedLength(title, "var(--sui-font-size-md)")`;
    - `Number(fontWeight) <= 400`;
    - the title's height is within 1px of `parseFloat(getComputedStyle(title).lineHeight)` (one line);
    - the root's `getBoundingClientRect().height` equals the title's, and its padding and border widths are `0px`;
    - no `heading` role;
    - `textContrast(title) >= 4.5`.
- **`WithDescription`**
  - Args: a title and a description ("No pull requests match “flaky test”. Try a different search.").
  - Play asserts:
    - the title's font weight is at least 600 and greater than the description's;
    - the title's font size is greater than the description's;
    - the description's colour `isSameColor` as `var(--sui-color-text-muted)`;
    - the description's top is at or below the title's bottom;
    - `textContrast >= 4.5` on both;
    - no `heading` role.
- **`WithAction`**
  - Render: title, description and `action={<Button>Connect a repository</Button>}`.
  - Play asserts:
    - the button's top is below the description's bottom;
    - `textContrast >= 4.5` on the title and the description;
    - `userEvent.tab()` focuses the button (the empty state adds no tab stop of its own);
    - `focusRingContrast(button) >= 3`.
- **`LongText`**
  - Render: a `16rem` column holding a detailed empty state whose title and description are unbroken words, copying
    Alert's `LongText`.
  - Play asserts that neither part's `scrollWidth` exceeds its `clientWidth`, and the root fits the column. This guards
    `overflow-wrap: anywhere`.

No `KeyboardInteraction` story: the component has no interaction of its own. The action is the consumer's control, and
`WithAction` covers reaching it.

**Check:** run `pnpm test:storybook src/components/EmptyState/EmptyState.stories.tsx` and confirm `TitleOnly` fails
on the muted colour and `WithDescription` on the title's weight and size. That shows the assertions bite.

### 3. Complete the stylesheet

**File:** `src/components/EmptyState/EmptyState.module.css`. Add the `.title`, `.description`,
`.emptyState[data-detailed] .title` and `.action` rules from Approach.

**Check:** `pnpm test:storybook src/components/EmptyState/EmptyState.stories.tsx`. All four projects must pass, with
axe in `error` mode. Then commit steps 2 and 3 together.

### 4. Lint config and architecture notes

- `.oxlintrc.json`: add `"EmptyState": "div"` to `settings.jsx-a11y.components`, between `"Divider"` and `"Fieldset"`.
- `AGENTS.md`:
  - Add `EmptyState` (`div`) to the fixed-element list, with a sentence: "`EmptyState` omits `children`,
    `dangerouslySetInnerHTML` and `title`, declaring `title` as a `ReactNode` beside optional `description` and `action`
    `ReactNode`s, and its props go to the `div`".
  - Add `EmptyState` to the jsx-a11y component list in § Accessibility, in alphabetical place.
- `src/docs/Introduction.mdx`: the Feedback line becomes "`Alert`, `Badge`, `Counter`, `EmptyState` and `StatusDot`".
- `docs/design/concepts.md`: add a short `### Empty states` section after "Alerts and badges". It says:
  - With a title alone, an EmptyState is one line of muted body text, the look of a muted Text.
  - With a description or an action, the title takes Heading `size="lg"`'s look in the surrounding text colour, the
    description is muted, and the action follows.
  - The title isn't a heading. A `Heading size="lg"` given as a detailed empty state's title looks the same and adds
    it to the outline. A title-only empty state takes text.
  - It sets no alignment or width, so `Cover` and `Center` place it in a pane.
  - It has no role.

**Check:** `pnpm lint`, `pnpm format:check`.

### 5. Convert the examples and rewrite the Composition guide

- `src/docs/EmptyState.stories.tsx`: convert as in Approach, keeping the `WithAction` and `NoResults` export names.
  - `WithAction` play: drop the level 2 heading assertion. Assert that the text "No pull requests yet" is present, that
    there's no `heading` role inside the pane, and that the button is present. It may also assert that the empty
    state's horizontal centre is within 1px of the pane's, to show the composition centres it.
  - `NoResults` play: keep both heading assertions (level 2 "Search results", level 3 "No matches"). The second now
    comes from the `Heading` passed as `title`.
  - Drop the imports that are no longer used (`Stack`, `Text`, and `Heading` in `WithAction` if unused), so oxlint and
    fallow stay clean.
- `src/docs/Composition.mdx`, § Empty states: rewrite as in Approach and update the `tsx` code block to the
  `EmptyState` version. Guides use lists, not tables, because this Storybook has no `remark-gfm`.

**Check:**

- `pnpm test:storybook src/docs/EmptyState.stories.tsx` (four projects).
- MDX doesn't run in the storybook test projects, so also run `pnpm build-storybook`, which fails on a broken
  `<Canvas of>` reference, or open `guides-composition--docs` in the factory's Storybook and confirm both canvases
  render.

### 6. Full verification

- `pnpm verify` (lint, format check, typecheck, every unit and story test).
- `pnpm build`, because `src/index.ts` changed. Confirm that the emitted `EmptyState.js` imports an `EmptyState.css`,
  with no `.module` in the name, and that the emitted `index.js` re-exports `EmptyState`.
- `fallow audit --format json --quiet --explain --gate-marker agent` must not `fail`.
- Optional but recommended, per AGENTS.md's tree-shaking note: a throwaway consumer that imports `Alert` only must
  contain no `EmptyState` JS or CSS.

## Risks

**Confidence:** high. This is a small presentational component on existing tokens, with established patterns to copy
(`Alert` for the API and title, `Text` and `Heading` for the typography, `Center` for presence attributes).

**Sensitive areas and what a reviewer should watch:**

- **The documented decision reverses.**
  - The Composition guide said StylesUI deliberately has no empty-state component.
  - This PR rewrites that section and converts `Examples/Empty state` instead of leaving two recipes.
  - MDX `<Canvas of>` references aren't covered by `pnpm verify`; step 5 names `pnpm build-storybook` as the check.
- **The title is text, not a heading.**
  - This follows AC 2 (a muted line, not a heading) and `Alert`'s precedent.
  - The guide's old recipe used `Heading`; a `Heading` passed as `title` restores that, and the detailed title matches
    `Heading size="lg"`, so the look doesn't change.
  - If the maintainer prefers an optional `headingLevel` prop (as `AccordionItem` and `NavListGroup` take), it can be
    added later without breaking anything.
- **No built-in alignment or width.**
  - To keep the title-only form a true drop-in for a muted `Text`, the component sets no `text-align`, padding or
    maximum width in any form; centring in a pane stays `Cover` plus `Center`.
  - If the maintainer wants every empty state centred by default, that's a CSS-only change. It would make the title-only
    form differ from the plain text it replaces, though.
- **`data-detailed` is derived from content.** `hasContent` decides it, so `description={""}` or `action={false}` keep
  the muted title-only look. Unit tests pin this.
- **Font metrics in the four projects.** "One line" is asserted as height within 1px of the computed `line-height`, and
  the playful theme's fonts load asynchronously. If that comparison flakes, compare against `getClientRects()` on a
  `Range` over the title text instead (one line box) rather than loosening the tolerance.
- **The prop order in JSX** (alphabetical, then `aria-*`, then `data-*`) isn't enforced by tooling, so check it by hand
  in the stories and examples.
