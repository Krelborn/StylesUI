import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, userEvent, waitFor, within } from "storybook/test";

import type { ControlSize } from "../../forms";
import { withCustomProperties } from "../../layout";
import { borderContrast, focusRingContrast, resolvedColor, textContrast } from "../../test/colorContrast";
import { Box } from "../Box";
import { Button } from "../Button";
import { Cluster } from "../Cluster";
import { Stack } from "../Stack";

import { Segment } from "./Segment";
import { SegmentedControl } from "./SegmentedControl";

const sizes: ControlSize[] = ["sm", "md", "lg"];

function segmentOf(input: HTMLElement): HTMLElement {
  const segment = input.parentElement;

  if (!segment) {
    throw new Error("The input is not inside a segment");
  }

  return segment;
}

// The track has no role of its own, so it is reached through the segment around the input
function trackOf(input: HTMLElement): HTMLElement {
  const track = segmentOf(input).parentElement;

  if (!track) {
    throw new Error("The segment is not inside a track");
  }

  return track;
}

const transparent = "rgba(0, 0, 0, 0)";

// Checking fades the fill, border and text colour over 120ms and springs the lip, so the settled state is awaited
async function expectChecked(input: HTMLElement, text: HTMLElement): Promise<void> {
  const track = trackOf(input);
  const depth = parseFloat(getComputedStyle(track).getPropertyValue("--sui-control-depth"));
  const fill = resolvedColor(track, "var(--sui-color-primary)");
  const border = resolvedColor(track, "var(--sui-color-control-border)");
  const lip = `${resolvedColor(track, "var(--sui-color-shadow)")} 0px ${depth}px 0px 0px`;
  const textColor = resolvedColor(track, "var(--sui-color-on-primary)");

  await waitFor(() => {
    const style = getComputedStyle(input);

    expect(style.backgroundColor).toBe(fill);
    expect(style.borderTopColor).toBe(border);
    expect(style.boxShadow).toBe(lip);
    expect(getComputedStyle(text).color).toBe(textColor);
  });

  await expect(textContrast(text, "var(--sui-color-primary)")).toBeGreaterThanOrEqual(4.5);
}

async function expectUnchecked(input: HTMLElement, text: HTMLElement): Promise<void> {
  const textColor = resolvedColor(trackOf(input), "var(--sui-color-text)");

  await waitFor(() => {
    const style = getComputedStyle(input);

    expect(style.backgroundColor).toBe(transparent);
    expect(style.borderTopColor).toBe(transparent);
    expect(style.boxShadow).toBe("none");
    expect(getComputedStyle(text).color).toBe(textColor);
  });
}

async function expectDimmed(input: HTMLElement, text: HTMLElement, dimmed: boolean): Promise<void> {
  const opacity = dimmed ? "0.5" : "1";

  await expect(getComputedStyle(input).opacity, `${text.textContent} input`).toBe(opacity);
  await expect(getComputedStyle(text).opacity, `${text.textContent} text`).toBe(opacity);
  await expect(getComputedStyle(input).cursor, `${text.textContent} cursor`).toBe(dimmed ? "not-allowed" : "pointer");
}

const meta = {
  title: "Forms/SegmentedControl",
  component: SegmentedControl,
  args: {
    defaultValue: "system",
    label: "Appearance",
    onValueChange: fn(),
  },
  argTypes: {
    children: {
      control: false,
      description: "The `Segment`s",
      table: { type: { summary: "ReactNode" } },
    },
    defaultValue: {
      control: "text",
      description:
        "The value selected at first. It leaves the control uncontrolled, so the segments keep the user's choices.",
      table: { type: { summary: "string" } },
    },
    description: {
      control: "text",
      description: "Supporting text shown below the label, linked to the control with `aria-describedby`",
      table: { type: { summary: "ReactNode" } },
    },
    disabled: {
      control: "boolean",
      description: "Disables every segment and dims the control",
      table: { type: { summary: "boolean" } },
    },
    error: {
      control: "text",
      description:
        "Error message shown below the segments, linked to the control with `aria-describedby`. It marks the control invalid and draws the track's border in the danger colour.",
      table: { type: { summary: "ReactNode" } },
    },
    label: {
      control: "text",
      description: "Label for the control, rendered as its `legend`, which names it",
      table: { type: { summary: "ReactNode" } },
      type: { name: "other", required: true, value: "ReactNode" },
    },
    name: {
      control: "text",
      description:
        "Name every segment submits its value under. Defaults to a generated name that is unique to the control.",
      table: { type: { summary: "string" } },
    },
    onValueChange: {
      control: false,
      description: "Called with the value of the segment the user selects, after that segment's own `onChange`",
      table: { type: { summary: "(value: string) => void" } },
    },
    required: {
      control: "boolean",
      description:
        "Whether one segment must be selected. It marks the control and every segment required and adds an asterisk to the label.",
      table: { defaultValue: { summary: "false" }, type: { summary: "boolean" } },
    },
    value: {
      control: false,
      description:
        "The selected value, which makes the control controlled: the selection follows it, so update it from `onValueChange`. Give a value that matches no segment to select none.",
      table: { type: { summary: "string" } },
    },
  },
  parameters: {
    a11y: { test: "error" },
  },
  render: (args) => (
    <SegmentedControl {...args}>
      <Segment value="light">Light</Segment>
      <Segment value="dark">Dark</Segment>
      <Segment value="system">System</Segment>
    </SegmentedControl>
  ),
} satisfies Meta<typeof SegmentedControl>;

export default meta;

type Story = StoryObj<typeof meta>;

/**
 * Three choices in a bordered track. The selected one is filled with the primary colour, and clicking anywhere on a
 * segment, its text included, selects it.
 */
export const Default: Story = {
  play: async ({ args, canvas }) => {
    const dark = canvas.getByRole("radio", { name: "Dark" });
    const darkText = canvas.getByText("Dark");
    const system = canvas.getByRole("radio", { name: "System" });
    const systemText = canvas.getByText("System");
    const track = trackOf(dark);

    await expect(getComputedStyle(track).borderTopColor).toBe(resolvedColor(track, "var(--sui-color-input-border)"));
    await expect(borderContrast(track)).toBeGreaterThanOrEqual(3);
    await expectChecked(system, systemText);
    await expectUnchecked(dark, darkText);
    // axe only sees the resting state, so the hover fill is measured directly
    await expect(textContrast(darkText, "var(--sui-color-secondary-subtle)")).toBeGreaterThanOrEqual(4.5);

    const segment = segmentOf(dark).getBoundingClientRect();
    await expect(dark.getBoundingClientRect().width).toBeCloseTo(segment.width, 0);
    await expect(dark.getBoundingClientRect().height).toBeCloseTo(segment.height, 0);

    // The text sits above the input, so the click has to reach the input through it
    const { height, left, top, width } = darkText.getBoundingClientRect();
    await expect(document.elementFromPoint(left + width / 2, top + height / 2)).toBe(dark);

    await userEvent.click(dark);
    await expect(dark).toBeChecked();
    await expect(args.onValueChange).toHaveBeenLastCalledWith("dark");
    await expectChecked(dark, darkText);
    await expectUnchecked(system, systemText);
  },
};

/**
 * `sm`, `md` and `lg` sit level with a Button of the same size, apart from the lip in themes with depth, for which the
 * track reserves room
 */
export const Sizes: Story = {
  render: (args) => (
    <Stack gap={4}>
      {sizes.map((size) => (
        <Cluster align="end" gap={3} key={size}>
          <SegmentedControl {...args} label={`Appearance ${size}`} size={size}>
            <Segment value="light">Light</Segment>
            <Segment value="dark">Dark</Segment>
            <Segment value="system">System</Segment>
          </SegmentedControl>
          <Button size={size} variant="secondary">{`Button ${size}`}</Button>
        </Cluster>
      ))}
    </Stack>
  ),
  play: async ({ canvas }) => {
    for (const size of sizes) {
      const group = within(canvas.getByRole("radiogroup", { name: `Appearance ${size}` }));
      const light = group.getByRole("radio", { name: "Light" });
      const track = trackOf(light);
      const button = canvas.getByRole("button", { name: `Button ${size}` });
      const depth = parseFloat(getComputedStyle(track).getPropertyValue("--sui-control-depth"));

      await expect(
        Math.abs(track.getBoundingClientRect().height - depth - button.getBoundingClientRect().height),
        size
      ).toBeLessThan(1);
      await expect(light.getBoundingClientRect().width, size).toBeGreaterThanOrEqual(24);
    }
  },
};

/**
 * A disabled segment is dimmed and cannot be selected. `disabled` on the control disables every segment.
 */
export const Disabled: Story = {
  render: (args) => (
    <Stack gap={4}>
      <SegmentedControl {...args}>
        <Segment value="light">Light</Segment>
        <Segment disabled={true} value="dark">
          Dark
        </Segment>
        <Segment value="system">System</Segment>
      </SegmentedControl>
      <SegmentedControl {...args} disabled={true} label="Appearance (disabled)">
        <Segment value="light">Light</Segment>
        <Segment value="dark">Dark</Segment>
        <Segment value="system">System</Segment>
      </SegmentedControl>
    </Stack>
  ),
  play: async ({ canvas }) => {
    const segments = within(canvas.getByRole("radiogroup", { name: "Appearance" }));
    const disabledSegments = within(canvas.getByRole("radiogroup", { name: "Appearance (disabled)" }));
    const dark = segments.getByRole("radio", { name: "Dark" });

    await expect(dark).toBeDisabled();
    await expectDimmed(dark, segments.getByText("Dark"), true);
    await expectDimmed(segments.getByRole("radio", { name: "Light" }), segments.getByText("Light"), false);

    for (const name of ["Light", "Dark", "System"]) {
      const input = disabledSegments.getByRole("radio", { name });

      await expect(input).toBeDisabled();
      await expectDimmed(input, disabledSegments.getByText(name), true);
    }
  },
};

/**
 * An `error` draws the track's border in the danger colour and describes the group
 */
export const WithError: Story = {
  args: {
    defaultValue: undefined,
    error: "Choose an appearance",
    required: true,
  },
  play: async ({ canvas }) => {
    const group = canvas.getByRole("radiogroup", { name: "Appearance" });
    const track = trackOf(canvas.getByRole("radio", { name: "Light" }));

    await expect(group).toHaveAccessibleDescription("Choose an appearance");
    await expect(getComputedStyle(track).borderTopColor).toBe(resolvedColor(track, "var(--sui-color-danger-text)"));
    await expect(borderContrast(track)).toBeGreaterThanOrEqual(3);
  },
};

/**
 * `--sui-segmented-control-bg`, `--sui-segmented-control-border` and the `--sui-segment-selected-*` tokens, set on an
 * ancestor, restyle every control inside it: here a tinted track with no visible border, and a selected segment raised
 * on a shadow in the field colour with body text
 */
export const RestyledTrack: Story = {
  render: (args) => (
    <Box
      style={withCustomProperties(
        {
          "--sui-segment-selected-bg": "var(--sui-color-field)",
          "--sui-segment-selected-fg": "var(--sui-color-text)",
          "--sui-segment-selected-shadow": "0 1px 2px rgb(0 0 0 / 0.3)",
          "--sui-segmented-control-bg": "var(--sui-color-secondary-subtle)",
          "--sui-segmented-control-border": "var(--sui-color-secondary-subtle)",
        },
        undefined
      )}
    >
      <SegmentedControl {...args}>
        <Segment value="light">Light</Segment>
        <Segment value="dark">Dark</Segment>
        <Segment value="system">System</Segment>
      </SegmentedControl>
    </Box>
  ),
  play: async ({ canvas }) => {
    const system = canvas.getByRole("radio", { name: "System" });
    const systemText = canvas.getByText("System");
    const track = trackOf(system);
    const tint = resolvedColor(track, "var(--sui-color-secondary-subtle)");

    await Promise.all(system.getAnimations().map((animation) => animation.finished));
    await expect(getComputedStyle(track).backgroundColor).toBe(tint);
    await expect(getComputedStyle(track).borderTopColor).toBe(tint);
    await expect(getComputedStyle(system).backgroundColor).toBe(resolvedColor(track, "var(--sui-color-field)"));
    await expect(getComputedStyle(system).boxShadow).toBe("rgba(0, 0, 0, 0.3) 0px 1px 2px 0px");
    await expect(getComputedStyle(systemText).color).toBe(resolvedColor(systemText, "var(--sui-color-text)"));
    await expect(textContrast(systemText, "var(--sui-color-field)")).toBeGreaterThanOrEqual(4.5);
    await expect(textContrast(canvas.getByText("Dark"))).toBeGreaterThanOrEqual(4.5);

    await userEvent.tab();
    await expect(system).toHaveFocus();
    await expect(focusRingContrast(system)).toBeGreaterThanOrEqual(3);
  },
};

/**
 * The control is one tab stop. The arrow keys move the selection, the focused segment shows a ring, the track's
 * border keeps 3:1, and the selected segment's text keeps 4.5:1 on the primary fill.
 */
export const KeyboardInteraction: Story = {
  render: (args) => (
    <Stack gap={4}>
      <Button>Before the control</Button>
      <SegmentedControl {...args}>
        <Segment value="light">Light</Segment>
        <Segment value="dark">Dark</Segment>
        <Segment value="system">System</Segment>
      </SegmentedControl>
      <Button>After the control</Button>
    </Stack>
  ),
  play: async ({ args, canvas }) => {
    const system = canvas.getByRole("radio", { name: "System" });
    const light = canvas.getByRole("radio", { name: "Light" });
    const track = trackOf(system);

    await userEvent.tab();
    await userEvent.tab();
    await expect(system).toHaveFocus();
    await expect(system.matches(":focus-visible")).toBe(true);
    await expect(parseFloat(getComputedStyle(system).outlineWidth)).toBeGreaterThanOrEqual(2);
    await expect(focusRingContrast(system)).toBeGreaterThanOrEqual(3);
    await expect(borderContrast(track)).toBeGreaterThanOrEqual(3);
    await expectChecked(system, canvas.getByText("System"));

    await userEvent.keyboard("{ArrowRight}");
    await expect(light).toHaveFocus();
    await expect(light).toBeChecked();
    await expect(args.onValueChange).toHaveBeenLastCalledWith("light");
    await expect(focusRingContrast(light)).toBeGreaterThanOrEqual(3);
    await expectChecked(light, canvas.getByText("Light"));
    await expectUnchecked(system, canvas.getByText("System"));

    await userEvent.tab();
    await expect(canvas.getByRole("button", { name: "After the control" })).toHaveFocus();
  },
};
