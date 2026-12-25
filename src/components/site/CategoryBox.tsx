import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { ChevronDown, Images, Lock } from "lucide-react";

import { img } from "@/lib/mock-data";
import { categoryCatalog, visibleCategoryCount } from "@/lib/category-catalog";
import type { ApiVideo } from "@/lib/api-client";
import { Button } from "@/components/ui/button";

export function CategoryBox({
  withLeaks = false,
  videos = [],
}: {
  withLeaks ? : boolean;
  videos ? : ApiVideo[];
}) {
  const [expanded, setExpanded] = useState(false);
  
  const categories = categoryCatalog(withLeaks);
  
  const visibleCount = visibleCategoryCount(
    expanded,
    4,
    categories.length
  );
  
  const visibleCategories = categories.slice(0, visibleCount);
  
  return (
    <section className="rounded-3xl surface-card p-5 sm:p-7">

      {/* Heading */}
      <div className="mb-5 flex items-center justify-between">

        <h2 className="flex items-center gap-3 font-display text-lg font-bold sm:text-2xl">
          <span className="h-7 w-1.5 shrink-0 rounded-full bg-accent" />
          Browse categories
        </h2>

        {/* Dropdown arrow */}
        {categories.length > 8 && (
          <Button
            variant="ghost"
            size="icon"
            className="size-10 shrink-0 rounded-full text-accent hover:bg-accent/10"
            aria-label={expanded ? "Collapse categories" : "Show more categories"}
            aria-expanded={expanded}
            onClick={() => setExpanded(!expanded)}
          >
            <ChevronDown
              className={`size-6 transition-transform duration-300 ${
                expanded ? "rotate-180" : ""
              }`}
            />
          </Button>
        )}

      </div>

      {/* Horizontal category row */}
      <div
        className="flex items-stretch gap-2.5 overflow-x-auto pb-3 scrollbar-hide"
      >
        {visibleCategories.map((c, i) => {
          const cover = videos.length
            ? videos[i % videos.length]?.thumbnail
            : undefined;

          const card = (
            <>
              <img
                src={cover ?? c.image ?? img(c.seed, 640, 512)}
                alt=""
                loading="lazy"
                width={640}
                height={512}
                className="absolute inset-0 size-full object-cover transition-transform duration-500 motion-reduce:transition-none group-hover:scale-105"
              />

              {/* Bottom gradient and title */}
              <div className="absolute inset-x-0 bottom-0 flex items-center gap-1.5 bg-gradient-to-t from-background via-background/80 to-transparent p-2.5 sm:p-3">

                {c.slug === "gallery" && (
                  <Images className="size-4 shrink-0" />
                )}

                {c.slug === "premium" && (
                  <Lock className="size-4 shrink-0" />
                )}

                <p className="truncate text-xs font-bold sm:text-sm">
                  {c.title}
                </p>

              </div>
            </>
          );

          {/* Alternate large and small cards */}
          const isLarge = i % 2 === 0;

          const classes = `
            group relative block h-[145px] shrink-0 overflow-hidden
            rounded-2xl border border-border
            transition-colors hover:border-accent
            ${isLarge
              ? "w-[140px] sm:h-[170px] sm:w-[180px]"
              : "w-[85px] sm:h-[170px] sm:w-[105px]"
            }
          `;

          if (c.slug === "gallery") {
            return (
              <Link key={c.slug} to="/gallery" className={classes}>
                {card}
              </Link>
            );
          }

          if (c.slug === "legends") {
            return (
              <Link key={c.slug} to="/legends" className={classes}>
                {card}
              </Link>
            );
          }

          if (c.slug === "premium") {
            return (
              <Link key={c.slug} to="/premium" className={classes}>
                {card}
              </Link>
            );
          }

          return (
            <Link
              key={c.slug}
              to="/category/$slug"
              params={{ slug: c.slug }}
              className={classes}
            >
              {card}
            </Link>
          );
        })}
      </div>

    </section>
  );
}