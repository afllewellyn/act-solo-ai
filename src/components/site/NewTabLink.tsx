import { forwardRef, type ComponentPropsWithoutRef } from "react";
import { Link } from "react-router-dom";

type Props = ComponentPropsWithoutRef<typeof Link> & {
  /**
   * Give the link an accessible name that includes the note, instead of adding hidden text. Use it
   * where the visible text must stay exactly as written, such as inside an FAQ answer.
   */
  label?: string;
};

/**
 * An in-site link that opens in a new tab. The hidden note tells screen reader users what the
 * link will do, and `noopener` keeps the new tab from reaching back into this one.
 */
export const NewTabLink = forwardRef<HTMLAnchorElement, Props>(({ children, label, ...props }, ref) => (
  <Link {...props} ref={ref} target="_blank" rel="noopener noreferrer" aria-label={label}>
    {children}
    {!label && <span className="sr-only"> (opens in a new tab)</span>}
  </Link>
));
NewTabLink.displayName = "NewTabLink";

export default NewTabLink;
