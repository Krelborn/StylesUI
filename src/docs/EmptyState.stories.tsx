import type { Meta, StoryObj } from "@storybook/react-vite";
import type { CSSProperties, JSX } from "react";
import { useId } from "react";
import { expect } from "storybook/test";

import { Box } from "../components/Box";
import { Button } from "../components/Button";
import { Center } from "../components/Center";
import { Cover } from "../components/Cover";
import { EmptyState } from "../components/EmptyState";
import { Heading } from "../components/Heading";

const paneStyle: CSSProperties = {
  blockSize: "20rem",
  border: "var(--sui-border-width, 1px) solid var(--sui-color-border, #d1d5db)",
  borderRadius: "var(--sui-radius-md, 4px)",
};

const meta = {
  title: "Examples/Empty state",
  parameters: {
    a11y: { test: "error" },
  },
} satisfies Meta;

export default meta;

type Story = StoryObj<typeof meta>;

/**
 * A list with nothing in it yet, and the action that fills it. `Cover` centres the message in its pane and `Center`
 * keeps it to a readable width and centres its lines.
 */
export const WithAction: Story = {
  render: () => (
    <Box as="section" style={paneStyle} aria-label="Pull requests" data-testid="pane">
      <Cover minimumHeight="100%">
        <Center intrinsic={true} style={{ textAlign: "center" }} width="prose">
          <EmptyState
            action={<Button>Connect a repository</Button>}
            description="Connect a repository to see the pull requests waiting for your review."
            title="No pull requests yet"
          />
        </Center>
      </Cover>
    </Box>
  ),
  play: async ({ canvas }) => {
    const title = canvas.getByText("No pull requests yet");
    const pane = canvas.getByTestId("pane");
    const centre = (element: HTMLElement): number => {
      const { left, width } = element.getBoundingClientRect();
      return left + width / 2;
    };

    await expect(canvas.queryByRole("heading")).toBeNull();
    await expect(canvas.getByRole("button", { name: "Connect a repository" })).toBeInTheDocument();
    await expect(Math.abs(centre(title) - centre(pane))).toBeLessThanOrEqual(1);
  },
};

/**
 * A pane of search results, headed at level 2, whose empty state sits under that heading
 */
function SearchResultsPane(): JSX.Element {
  const headingId = useId();

  return (
    <Box as="section" style={paneStyle} aria-labelledby={headingId}>
      <Cover
        minimumHeight="100%"
        top={
          <Heading id={headingId} level={2} size="md">
            Search results
          </Heading>
        }
      >
        <Center intrinsic={true} style={{ textAlign: "center" }} width="prose">
          <EmptyState
            description="No pull requests match “flaky test”. Try a different search."
            title={
              <Heading level={3} size="lg">
                No matches
              </Heading>
            }
          />
        </Center>
      </Cover>
    </Box>
  );
}

/**
 * A search with no matches has nothing to do, so it has no action. The empty state sits in a pane under a level 2
 * heading, so its own title is a level 3 heading.
 */
export const NoResults: Story = {
  render: () => <SearchResultsPane />,
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("heading", { level: 2, name: "Search results" })).toBeInTheDocument();
    await expect(canvas.getByRole("heading", { level: 3, name: "No matches" })).toBeInTheDocument();
  },
};
