"use client";

import type { Route } from "next";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { AnchorHTMLAttributes } from "react";

interface IntentLinkProps<T extends string> extends Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "href"> {
  href: Route<T>;
}

// A link that loads its page once a pointer or the focus reaches it, not on sight
const IntentLink = <T extends string>({ href, onPointerEnter, onFocus, ...props }: IntentLinkProps<T>) => {
  const router = useRouter();
  return (
    <Link
      {...props}
      href={href}
      prefetch={false}
      onPointerEnter={(event) => {
        router.prefetch(href);
        onPointerEnter?.(event);
      }}
      onFocus={(event) => {
        router.prefetch(href);
        onFocus?.(event);
      }}
    />
  );
};

export default IntentLink;
