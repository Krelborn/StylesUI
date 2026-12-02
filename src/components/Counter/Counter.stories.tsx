import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, within } from "storybook/test";

import { resolvedColor, textContrast } from "../../test/colorContrast";
import type { BadgeTone } from "../Badge";
import { Cluster } from "../Cluster";
import { Stack } from "../Stack";
import { Text } from "../Text";

import type { CounterVariant } from "./Counter";
import { Counter } from "./Counter";

const tones: BadgeTone[] = ["danger", "info", "neutral", "primary", "success", "warning"];
const variants: CounterVariant[] = ["solid", "subtle", "plain"];

const meta = {
  title: "Feedback/Counter",
  component: Counter,
  args: {
    count: 3,
  },
  parameters: {
    a11y: { test: "error" },
  },
} satisfies Meta<typeof Counter>;

export default meta;

type Story = StoryObj<typeof meta>;

/**
 * A neutral, subtle count, such as the number of items in a list
 */
export const Default: Story = {
  play: async ({ canvas }) => {
    const counter = canvas.getByText("3");
    const { height } = counter.getBoundingClientRect();

    await expect(height).toBeLessThan(24);
    await expect(parseFloat(getComputedStyle(counter).borderTopLeftRadius)).toBeGreaterThanOrEqual(height);
  },
};

/**
 * Every tone in each variant: `solid` and `subtle` in Badge's colours, and `plain` in the tone's text colour. Each count
 * keeps 4.5:1 text contrast.
 */
export const Tones: Story = {
  render: () => (
    <Stack>
      {variants.map((variant) => (
        <Cluster as="section" key={variant} aria-label={variant}>
          {tones.map((tone, index) => (
            <Counter count={index + 1} key={tone} tone={tone} variant={variant} />
          ))}
        </Cluster>
      ))}
    </Stack>
  ),
  play: async ({ canvas }) => {
    for (const variant of variants) {
      const row = within(canvas.getByRole("region", { name: variant }));

      for (const [index, tone] of tones.entries()) {
        const counter = row.getByText(String(index + 1));

        await expect(textContrast(counter), `${tone} ${variant}`).toBeGreaterThanOrEqual(4.5);
      }
    }
  },
};

/**
 * `plain` draws the count with no pill: no fill, border or padding, in its tone's text colour, muted for `neutral`, so
 * a list of counts can mark the urgent ones in the primary text colour
 */
export const Plain: Story = {
  render: () => (
    <Cluster>
      <Counter count={12} variant="plain" />
      <Counter count={3} tone="primary" variant="plain" />
    </Cluster>
  ),
  play: async ({ canvas }) => {
    const neutral = canvas.getByText("12");
    const primary = canvas.getByText("3");
    const style = getComputedStyle(neutral);

    await expect(style.backgroundColor).toBe("rgba(0, 0, 0, 0)");
    await expect(style.borderTopColor).toBe("rgba(0, 0, 0, 0)");
    await expect(style.paddingInlineStart).toBe("0px");
    await expect(style.color).toBe(resolvedColor(neutral, "var(--sui-color-text-muted)"));
    await expect(getComputedStyle(primary).color).toBe(resolvedColor(primary, "var(--sui-color-primary)"));
  },
};

/**
 * A count above `max` shows the maximum followed by "+"
 */
export const Max: Story = {
  args: {
    count: 120,
    max: 99,
  },
  play: async ({ canvas }) => {
    await expect(canvas.getByText("99+")).toBeInTheDocument();
  },
};

/**
 * `capped` marks a count known only as a lower bound, such as the first page of search results
 */
export const Capped: Story = {
  args: {
    capped: true,
    count: 30,
  },
  play: async ({ canvas }) => {
    await expect(canvas.getByText("30+")).toBeInTheDocument();
  },
};

/**
 * `hiddenSuffix` gives the number its meaning for screen readers, which read this counter as "3 new"
 */
export const HiddenSuffix: Story = {
  render: () => (
    <Text>
      Inbox <Counter count={3} hiddenSuffix="new" tone="primary" variant="solid" />
    </Text>
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getByText("3").textContent).toBe("3 new");
    await expect(canvas.getByText("new").getBoundingClientRect().width).toBeLessThanOrEqual(1);
  },
};
