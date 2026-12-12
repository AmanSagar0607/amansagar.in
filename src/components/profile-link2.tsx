import React from "react";
import Link from "next/link";
import { IconBrandGithub, IconBrandBehance, IconBrandLinkedin, IconBrandX } from "@/components/icons";
import { MailOpen } from "@/components/icons";
import { Calendly } from "@/components/brand-icons";

export const ProfileLinks = () => {
  return (
      <div className="flex items-center border-neutral-100 pt-6 dark:border-neutral-800">
        {/* <p className="text-xs text-neutral-500 dark:text-neutral-400">Built with love by Aman Sagar</p> */}

        {/* Profile Links */}
        {/* mail */}
        <div className="justify-left flex items-center gap-4">
          <Link href="mailto:amansagar0307@gmail.com">
            <MailOpen className="size-5 text-neutral-500 hover:text-neutral-700 dark:hover:text-neutral-400" />
          </Link>
          {/* Calendly */}
          <Link
            href="https://calendly.com/amansagar0307/30min"
            className="text-neutral-500 hover:text-neutral-700 dark:hover:text-neutral-400"
          >
            <Calendly className="size-5" />
          </Link>
          {/* Github */}
          <Link href="https://github.com/amansagar0607">
            <IconBrandGithub className="size-5 text-neutral-500 hover:text-neutral-700 dark:hover:text-neutral-400" />
          </Link>
          {/* LinkedIn */}
          <Link href="https://linkedin.com/in/amansagar0607">
            <IconBrandLinkedin className="size-5 text-neutral-500 hover:text-neutral-700 dark:hover:text-neutral-400" />
          </Link>
          {/* X */}
          <Link href="https://x.com/amansagar0607">
            <IconBrandX className="size-5 text-neutral-500 hover:text-neutral-700 dark:hover:text-neutral-400" />
          </Link>
          {/* Behance */}
          <Link href="https://behance.net/amansagar0607">
            <IconBrandBehance className="size-5 text-neutral-500 hover:text-neutral-700 dark:hover:text-neutral-400" />
          </Link>
          {/* Hire Me */}
          {/* <Link
            href="https://calendly.com/amansagar0307/30min"
            className="group relative ml-4 flex items-center gap-2 rounded-full bg-neutral-200 px-4 py-1.5 pr-4 pl-3 text-sm font-medium text-secondary transition-colors hover:bg-neutral-700 dark:bg-neutral-700 dark:hover:bg-neutral-600"
          >
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-[ping_3s_cubic-bezier(0,0,0.2,1)_infinite] rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500"></span>
            </span>
            Hire Me
          </Link> */}
          {/* Medium */}
          {/* <Link
            href="https://medium.com/@amansagar0607"
            className="text-neutral-500 hover:text-neutral-700 dark:hover:text-neutral-400"
          >
            <Medium className="size-5" />
          </Link> */}
        </div>
      </div>
    
  );
};
