import type { JSX } from "react";

import { Box } from "../Box";

import type { IconProps } from "./Icon";
import { Icon } from "./Icon";

/**
 * A magnifying glass, for searching or filtering, such as beside a search field or on a button that opens one. It is hidden from assistive technology unless it has a `label`, so inside a button, name the button instead.
 *
 * @example
 * <IconButton label="Search" onClick={openSearch}>
 *   <SearchIcon />
 * </IconButton>
 */
export function SearchIcon(props: IconProps): JSX.Element {
  return (
    <Icon {...props}>
      {/* Lucide's "search" icon, under the licence in LICENSE */}
      <Box as="path" d="m21 21-4.34-4.34" />
      <Box as="circle" cx="11" cy="11" r="8" />
    </Icon>
  );
}
