"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Icon, Mark } from "./Icons";
export default function Nav() {
  const path = usePathname();
  return (
    <header className="site-head">
      <div className="nav-inner">
        <Link className="brand" href="/">
          <Mark />
          Recall
        </Link>
        <nav aria-label="Main navigation">
          {[
            ["/", "library", "Library"],
            ["/progress", "chart", "Progress"],
          ].map(([href, icon, label]) => (
            <Link
              key={href}
              href={href}
              aria-current={
                (href === "/" ? path !== "/progress" : path === href)
                  ? "page"
                  : undefined
              }
            >
              <Icon name={icon} />
              {label}
            </Link>
          ))}
        </nav>
        <span className="local">
          <Icon name="device" size={16} /> Personal workspace
        </span>
      </div>
    </header>
  );
}
