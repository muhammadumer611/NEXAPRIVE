"use client";

import { Menu as MenuIcon, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";

type Item = { href: string; label: string };
export function Menu({ groups }: { groups: { title: string; items: Item[] }[] }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const path = usePathname();
  useEffect(() => { dialog.current?.close(); }, [path]);
  return (
    <>
      <button type="button" className="menu-button" aria-haspopup="dialog" onClick={() => dialog.current?.showModal()}><MenuIcon size={20} aria-hidden="true" /><span>Menu</span></button>
      <dialog ref={dialog} className="menu" aria-label="All pages" onClick={(e) => { if (e.target === dialog.current) dialog.current.close(); }}>
        <button type="button" className="menu-button menu-close" onClick={() => dialog.current?.close()}><X size={20} aria-hidden="true" /><span>Close</span></button>
        <nav aria-label="All pages">
          {groups.map((g) => (
            <div key={g.title}>
              <h2>{g.title}</h2>
              <ul>{g.items.map((i) => <li key={i.href}><Link href={i.href} aria-current={path === i.href ? "page" : undefined} onClick={() => dialog.current?.close()}>{i.label}</Link></li>)}</ul>
            </div>
          ))}
        </nav>
      </dialog>
    </>
  );
}
