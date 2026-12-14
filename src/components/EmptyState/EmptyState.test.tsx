import { render, screen } from "@testing-library/react";
import type { ReactNode } from "react";
import { createRef } from "react";
import { describe, expect, it } from "vitest";

import { Button } from "../Button";
import { Heading } from "../Heading";

import { EmptyState } from "./EmptyState";

const emptyValues: { name: string; value: ReactNode }[] = [
  { name: "undefined", value: undefined },
  { name: "null", value: null },
  { name: "false", value: false },
  { name: "an empty string", value: "" },
  { name: "an empty fragment", value: <></> },
];

describe("EmptyState", () => {
  it("must render a div when only a title is given", () => {
    render(<EmptyState data-testid="empty-state" title="No saved searches" />);

    expect(screen.getByTestId("empty-state").tagName).toBe("DIV");
    expect(screen.getByTestId("empty-state")).toHaveTextContent("No saved searches");
  });

  it("must have no role when none is given", () => {
    render(<EmptyState data-testid="empty-state" title="No saved searches" />);

    expect(screen.getByTestId("empty-state")).not.toHaveAttribute("role");
  });

  it("must not render the title as a heading when it is text", () => {
    render(<EmptyState description="Try again" title="No saved searches" />);

    expect(screen.queryByRole("heading")).toBeNull();
  });

  it("must render a heading when a Heading is given as the title", () => {
    render(<EmptyState title={<Heading level={3}>No matches</Heading>} />);

    expect(screen.getByRole("heading", { level: 3, name: "No matches" })).toBeInTheDocument();
  });

  it("must not set a title attribute when a title is given", () => {
    render(<EmptyState data-testid="empty-state" title="No saved searches" />);

    expect(screen.getByTestId("empty-state")).not.toHaveAttribute("title");
    expect(screen.queryByTitle("No saved searches")).not.toBeInTheDocument();
  });

  it("must not mark the empty state detailed when only a title is given", () => {
    render(<EmptyState data-testid="empty-state" title="No saved searches" />);

    expect(screen.getByTestId("empty-state")).not.toHaveAttribute("data-detailed");
  });

  it.each(emptyValues)("must not mark it detailed when description and action are $name", ({ value }) => {
    render(<EmptyState action={value} data-testid="empty-state" description={value} title="No saved searches" />);

    expect(screen.getByTestId("empty-state")).not.toHaveAttribute("data-detailed");
  });

  it("must render the description and mark it detailed when a description is given", () => {
    render(<EmptyState data-testid="empty-state" description="Searches you save appear here" title="Nothing saved" />);

    expect(screen.getByText("Searches you save appear here")).toBeInTheDocument();
    expect(screen.getByTestId("empty-state")).toHaveAttribute("data-detailed", "");
  });

  it("must render the action and mark it detailed when an action is given", () => {
    render(
      <EmptyState action={<Button>Connect a repository</Button>} data-testid="empty-state" title="Nothing here" />
    );

    expect(screen.getByRole("button", { name: "Connect a repository" })).toBeInTheDocument();
    expect(screen.getByTestId("empty-state")).toHaveAttribute("data-detailed", "");
  });

  it("must render the title, description and action in that order when all are given", () => {
    render(
      <EmptyState
        action={<Button>Connect a repository</Button>}
        description="Connect one to see reviews"
        title="No pull requests yet"
      />
    );

    const title = screen.getByText("No pull requests yet");
    const description = screen.getByText("Connect one to see reviews");
    const action = screen.getByRole("button", { name: "Connect a repository" });

    expect(title.compareDocumentPosition(description) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(description.compareDocumentPosition(action) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });

  it("must forward native props when they are given", () => {
    render(<EmptyState data-testid="empty-state" id="no-searches" title="No saved searches" />);

    expect(screen.getByTestId("empty-state")).toHaveAttribute("id", "no-searches");
  });

  it("must merge className when one is given", () => {
    render(<EmptyState className="custom" data-testid="empty-state" title="No saved searches" />);

    expect(screen.getByTestId("empty-state")).toHaveClass("custom");
  });

  it("must forward ref when one is given", () => {
    const ref = createRef<HTMLDivElement>();

    render(<EmptyState ref={ref} data-testid="empty-state" title="No saved searches" />);

    expect(ref.current).toBe(screen.getByTestId("empty-state"));
  });

  it("must require a title when it is missing", () => {
    // @ts-expect-error title is required
    const element = <EmptyState />;

    expect(element).toBeDefined();
  });

  it("must reject as when it is given", () => {
    // @ts-expect-error EmptyState always renders a div
    const element = <EmptyState as="section" title="No saved searches" />;

    expect(element).toBeDefined();
  });

  it("must reject children when they are given", () => {
    // @ts-expect-error the content comes from title, description and action
    const element = <EmptyState title="No saved searches">Nothing</EmptyState>;

    expect(element).toBeDefined();
  });
});
