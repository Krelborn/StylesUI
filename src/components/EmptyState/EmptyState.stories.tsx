import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent } from "storybook/test";

import { resolvedLength } from "../../test/choiceControl";
import { focusRingContrast, isSameColor, textContrast } from "../../test/colorContrast";
import { Box } from "../Box";
import { Button } from "../Button";

import { EmptyState } from "./EmptyState";

const meta = {
  title: "Feedback/EmptyState",
  component: EmptyState,
  args: {
    title: "No saved searches",
  },
  parameters: {
    a11y: { test: "error" },
  },
} satisfies Meta<typeof EmptyState>;

export default meta;

type Story = StoryObj<typeof meta>;

/**
 * With only a title it renders as one line of muted text, the look of the plain message it replaces
 */
export const TitleOnly: Story = {
  render: (args) => <EmptyState {...args} data-testid="empty-state" />,
  play: async ({ canvas }) => {
    const root = canvas.getByTestId("empty-state");
    const title = canvas.getByText("No saved searches");
    const style = getComputedStyle(title);

    await expect(isSameColor(title, style.color, "var(--sui-color-text-muted)")).toBe(true);
    await expect(parseFloat(style.fontSize)).toBe(resolvedLength(title, "var(--sui-font-size-md)"));
    await expect(Number(style.fontWeight)).toBeLessThanOrEqual(400);
    // The body font and normal line height, resolved on a probe inside the title, so it shares the title's font size
    const probe = document.createElement("span");
    probe.style.fontFamily = "var(--sui-font-body)";
    probe.style.lineHeight = "var(--sui-line-height-normal)";
    title.append(probe);
    const probeStyle = getComputedStyle(probe);
    const [bodyFamily, normalLineHeight] = [probeStyle.fontFamily, probeStyle.lineHeight];
    probe.remove();
    await expect(style.fontFamily).toBe(bodyFamily);
    await expect(style.lineHeight).toBe(normalLineHeight);
    await expect(Math.abs(title.getBoundingClientRect().height - parseFloat(style.lineHeight))).toBeLessThanOrEqual(1);
    await expect(root.getBoundingClientRect().height).toBe(title.getBoundingClientRect().height);
    await expect(getComputedStyle(root).paddingBlockStart).toBe("0px");
    await expect(getComputedStyle(root).borderBlockStartWidth).toBe("0px");
    await expect(canvas.queryByRole("heading")).toBeNull();
    await expect(textContrast(title)).toBeGreaterThanOrEqual(4.5);
  },
};

/**
 * A description below the title says why there is nothing here or what to do about it. The title becomes a bold first
 * line.
 */
export const WithDescription: Story = {
  args: {
    description: "No pull requests match “flaky test”. Try a different search.",
    title: "No matches",
  },
  play: async ({ canvas }) => {
    const title = canvas.getByText("No matches");
    const description = canvas.getByText("No pull requests match “flaky test”. Try a different search.");
    const titleStyle = getComputedStyle(title);
    const descriptionStyle = getComputedStyle(description);

    await expect(Number(titleStyle.fontWeight)).toBeGreaterThanOrEqual(600);
    await expect(Number(titleStyle.fontWeight)).toBeGreaterThan(Number(descriptionStyle.fontWeight));
    await expect(parseFloat(titleStyle.fontSize)).toBeGreaterThan(parseFloat(descriptionStyle.fontSize));
    await expect(isSameColor(description, descriptionStyle.color, "var(--sui-color-text-muted)")).toBe(true);
    await expect(description.getBoundingClientRect().top).toBeGreaterThanOrEqual(title.getBoundingClientRect().bottom);
    await expect(textContrast(title)).toBeGreaterThanOrEqual(4.5);
    await expect(textContrast(description)).toBeGreaterThanOrEqual(4.5);
    await expect(canvas.queryByRole("heading")).toBeNull();
  },
};

/**
 * An action below the description offers the next step, such as a `Button` or a `Link`
 */
export const WithAction: Story = {
  args: {
    action: <Button>Connect a repository</Button>,
    description: "Connect a repository to see the pull requests waiting for your review.",
    title: "No pull requests yet",
  },
  play: async ({ canvas }) => {
    const button = canvas.getByRole("button", { name: "Connect a repository" });
    const description = canvas.getByText("Connect a repository to see the pull requests waiting for your review.");

    await expect(button.getBoundingClientRect().top).toBeGreaterThanOrEqual(description.getBoundingClientRect().bottom);
    await expect(textContrast(canvas.getByText("No pull requests yet"))).toBeGreaterThanOrEqual(4.5);
    await expect(textContrast(description)).toBeGreaterThanOrEqual(4.5);

    await userEvent.tab();

    await expect(button).toHaveFocus();
    await expect(focusRingContrast(button)).toBeGreaterThanOrEqual(3);
  },
};

/**
 * Unbroken words wrap inside a narrow column instead of overflowing it
 */
export const LongText: Story = {
  args: {
    description: "Pneumonoultramicroscopicsilicovolcanoconiosis",
    title: "Supercalifragilisticexpialidocious",
  },
  render: (args) => (
    <Box data-testid="column" style={{ inlineSize: "8rem" }}>
      <EmptyState {...args} data-testid="empty-state" />
    </Box>
  ),
  play: async ({ canvas }) => {
    const column = canvas.getByTestId("column");
    const root = canvas.getByTestId("empty-state");

    for (const part of [
      canvas.getByText("Supercalifragilisticexpialidocious"),
      canvas.getByText("Pneumonoultramicroscopicsilicovolcanoconiosis"),
    ]) {
      await expect(part.scrollWidth).toBeLessThanOrEqual(part.clientWidth);
    }

    await expect(root.getBoundingClientRect().width).toBeLessThanOrEqual(column.getBoundingClientRect().width);
  },
};
