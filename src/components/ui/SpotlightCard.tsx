"use client";

import { Children, cloneElement, type CSSProperties, type MouseEvent, type MouseEventHandler, type ReactElement } from "react";

type SpotlightChildProps = {
  className?: string;
  style?: CSSProperties;
  onMouseMove?: MouseEventHandler<HTMLElement>;
  onMouseLeave?: MouseEventHandler<HTMLElement>;
};

/** Adds cursor-following light and a subtle animated border to an existing card element. */
export function SpotlightCard({ children }: { children: ReactElement<SpotlightChildProps> }) {
  const child = Children.only(children);
  const childProps = child.props;

  const handleMouseMove = (event: MouseEvent<HTMLElement>) => {
    childProps.onMouseMove?.(event);
    const bounds = event.currentTarget.getBoundingClientRect();
    event.currentTarget.style.setProperty("--spotlight-x", `${event.clientX - bounds.left}px`);
    event.currentTarget.style.setProperty("--spotlight-y", `${event.clientY - bounds.top}px`);
  };

  return cloneElement(child, {
    className: `${childProps.className ?? ""} spotlight-card`.trim(),
    onMouseMove: handleMouseMove,
    onMouseLeave: (event) => childProps.onMouseLeave?.(event),
  });
}
