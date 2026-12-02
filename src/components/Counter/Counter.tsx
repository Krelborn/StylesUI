import { clsx } from "clsx";
import type { JSX } from "react";

import type { BadgeTone, BadgeVariant } from "../Badge";
import { Badge } from "../Badge";
import type { BoxProps } from "../Box";
import { VisuallyHidden } from "../VisuallyHidden";

import styles from "./Counter.module.css";

/**
 * Counter styles: Badge's variants, or `plain`, the count in its tone's text colour with no fill, border or padding
 */
export type CounterVariant = BadgeVariant | "plain";

/**
 * Props for `Counter`: its own props plus every `span` prop except `children`
 */
export interface CounterProps extends Omit<BoxProps<"span">, "as" | "children" | "dangerouslySetInnerHTML"> {
  /**
   * Whether the count is only a lower bound, which adds "+" after it, as in "30+". Defaults to `false`.
   */
  capped?: boolean;

  /**
   * The number shown. Below 1 the counter renders nothing.
   */
  count: number;

  /**
   * Words screen readers read after the count, hidden on screen, so that "3" reads as "3 new"
   */
  hiddenSuffix?: string;

  /**
   * The largest count shown, at least 1. A count above it shows as the maximum followed by "+", as in "99+".
   */
  max?: number;

  /**
   * Colour, from Badge's tones. Defaults to `neutral`.
   */
  tone?: BadgeTone;

  /**
   * Style: Badge's `solid` or `subtle`, or `plain`, which draws the count in its tone's text colour (muted text for
   * `neutral`, `--sui-color-primary-text` for `primary`) with no fill, border or padding. Defaults to `subtle`.
   */
  variant?: CounterVariant;
}

/**
 * A small pill showing a count, such as the unread items in a list. It renders nothing for a count below 1.
 *
 * @example
 * <Counter count={unread} hiddenSuffix="unread" max={99} tone="primary" variant="solid" />
 */
export function Counter({
  capped = false,
  className,
  count,
  hiddenSuffix,
  max,
  tone = "neutral",
  variant = "subtle",
  ...rest
}: CounterProps): JSX.Element | null {
  if (!(count >= 1)) {
    return null;
  }

  const overMax = max !== undefined && count > max;
  const shownCount = overMax ? max : count;

  return (
    <Badge
      {...rest}
      className={clsx(styles.counter, variant === "plain" && styles.plain, className)}
      tone={tone}
      variant={variant === "plain" ? "subtle" : variant}
    >
      {overMax || capped ? `${shownCount}+` : shownCount}
      {hiddenSuffix !== undefined && <VisuallyHidden>{` ${hiddenSuffix}`}</VisuallyHidden>}
    </Badge>
  );
}
