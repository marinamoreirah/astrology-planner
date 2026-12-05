"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, type ComponentProps, type MouseEvent } from "react";

/*
 * Moving within a page whose state lives in the query string (the calendar's zoom and day). A URL on the same
 * path only changes the query, in place and at once, through the History API that Next.js keeps in sync with
 * useSearchParams; any other URL is an ordinary navigation. Either way the browser history gets an entry.
 */

/** Goes to `href`: in place when only the query changes, as a navigation otherwise. */
export function useNavigate() {
  const router = useRouter();
  return useCallback(
    (href: string) => {
      const url = new URL(href, window.location.href);
      if (url.pathname === window.location.pathname) window.history.pushState(null, "", url.search);
      else router.push(href);
    },
    [router],
  );
}

/**
 * A link that changes the query in place, like useNavigate. A modified click (new tab, new window) stays a plain
 * link. It never prefetches: a calendar holds hundreds of these, and the ones on the same page need no request.
 */
export function QueryLink({ href, onClick, ...props }: ComponentProps<typeof Link> & { href: string }) {
  const navigate = useNavigate();
  return (
    <Link
      href={href}
      prefetch={false}
      scroll={false}
      onClick={(e: MouseEvent<HTMLAnchorElement>) => {
        onClick?.(e);
        if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
        e.preventDefault();
        navigate(href);
      }}
      {...props}
    />
  );
}
