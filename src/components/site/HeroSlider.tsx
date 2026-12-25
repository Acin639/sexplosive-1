import { useRef } from "react";
import { ChevronRight } from "lucide-react";

const BRANDS = [
  { name: "Netflix", logo: "https://cdn.simpleicons.org/netflix/E50914" },
  { name: "YouTube", logo: "https://cdn.simpleicons.org/youtube/FF0000" },
  { name: "TikTok", logo: "https://cdn.simpleicons.org/tiktok/ffffff" },
  { name: "Spotify", logo: "https://cdn.simpleicons.org/spotify/1DB954" },
  { name: "Disney+", logo: "https://cdn.simpleicons.org/disneyplus/ffffff" },
  { name: "Prime Video", logo: "https://cdn.simpleicons.org/primevideo/00A8E1" },
  { name: "HBO", logo: "https://cdn.simpleicons.org/hbo/ffffff" },
  { name: "Twitch", logo: "https://cdn.simpleicons.org/twitch/9146FF" },
  { name: "Instagram", logo: "https://cdn.simpleicons.org/instagram/E4405F" },
  { name: "Facebook", logo: "https://cdn.simpleicons.org/facebook/0866FF" },
];

export function BrandCarousel() {
  const scrollRef = useRef < HTMLDivElement > (null);
  
  const showMore = () => {
    scrollRef.current?.scrollBy({
      left: 400,
      behavior: "smooth",
    });
  };
  
  return (
    <section className="relative w-full">

      <div
        ref={scrollRef}
        className="flex items-center gap-5 overflow-x-auto scroll-smooth px-2 py-3 pr-24 scrollbar-hide"
      >
        {BRANDS.map((brand) => (
          <a
            key={brand.name}
            href="#"
            aria-label={brand.name}
            title={brand.name}
            className="group flex size-20 shrink-0 items-center justify-center rounded-full border border-accent/40 bg-card transition-all duration-300 hover:scale-105 hover:border-accent hover:bg-accent/10 sm:size-24"
          >
            <img
              src={brand.logo}
              alt={brand.name}
              loading="lazy"
              className="size-10 object-contain sm:size-12"
            />
          </a>
        ))}
      </div>

      {/* Right fading show more area */}
      <div className="absolute right-0 top-0 flex h-full items-center bg-gradient-to-l from-background via-background/90 to-transparent pl-12 pr-2">
        <button
          onClick={showMore}
          className="flex shrink-0 items-center gap-2 rounded-full px-4 py-3 text-sm font-semibold text-accent transition hover:bg-accent/10"
        >
          Show more
          <ChevronRight className="size-5" />
        </button>
      </div>

    </section>
  );
}