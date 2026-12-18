import type { CSSProperties } from "react";
import styles from "./ChristmasSanta.module.css";

/**
 * Decorative swaying Santa under the floating social bar. `items` is how many icons the bar shows,
 * so he sits just below it. A plain <img>: next/image does not optimise animated GIFs anyway.
 */
export function ChristmasSanta({ items }: { items: number }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      className={styles.santa}
      style={{ "--items": items } as CSSProperties}
      src="/assets/images/santa_circle_sway.gif"
      alt=""
      aria-hidden="true"
      width={619}
      height={679}
      decoding="async"
      fetchPriority="low"
      draggable={false}
    />
  );
}
