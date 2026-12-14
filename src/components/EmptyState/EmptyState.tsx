import { clsx } from "clsx";
import type { JSX, ReactNode } from "react";

import { hasContent } from "../../forms";
import type { BoxProps } from "../Box";
import { Box } from "../Box";

import styles from "./EmptyState.module.css";

/**
 * Props for `EmptyState`: its own props plus every native div prop
 */
export interface EmptyStateProps extends Omit<
  BoxProps<"div">,
  "as" | "children" | "dangerouslySetInnerHTML" | "title"
> {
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

/**
 * Message for a list or region with nothing in it, with an optional description and an optional next step. With only a
 * title it is one line of muted text, so it can replace a plain "nothing here" message. It sets no alignment or width,
 * so `Cover` and `Center` place it in a pane. It has no role, so screen readers read it in place. One that appears after
 * a filter changes can sit inside a rendered `aria-live="polite"` region.
 *
 * @example
 * <EmptyState title="No saved searches" />
 *
 * @example
 * <EmptyState
 *   description="Searches you save appear here."
 *   title="No saved searches"
 * />
 *
 * @example
 * <EmptyState
 *   action={<Button>Connect a repository</Button>}
 *   description="Connect a repository to see the pull requests waiting for your review."
 *   title="No pull requests yet"
 * />
 */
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
