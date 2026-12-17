import type { ApiVideo } from "@/lib/mock-videos";

export type { ApiVideo };

// PocketBase API
export const API = "https://sexplosive-6s83dc.db.enzonic.com";

// Original Render search API
const SEARCH_API = "https://vhx-api-zgh1.onrender.com";

const COLLECTIONS = {
  shorts: "shorts",
};

type PBRecord = {
  id: string;
  title?: string;
  name?: string;
  thumbnail?: string;
  thumbnailUrl?: string;
  contentUrl?: string;
  video?: string;
  default_quality_url?: string;
  hd_quality?: string;
  low_quality?: string;
  uhd_quality?: string;
  duration?: string;
  views?: string | number;
  category?: string;
  [key: string]: any;
};

type PBResponse = {
  page: number;
  perPage: number;
  totalItems: number;
  totalPages: number;
  items: PBRecord[];
};

type ListResponse = {
  success: boolean;
  count?: number;
  videos?: ApiVideo[];
  error?: string;
};

/* VIDEO CONVERTER */

function hashString(str: string) {
  let h = 2166136261;

  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }

  return Math.abs(h).toString(36);
}

function withIds(records: PBRecord[]): ApiVideo[] {
  return records.map((record) => ({
    ...record,

    id:
      record.id ||
      `v-${hashString(
        record.default_quality_url ||
        record.contentUrl ||
        record.thumbnail ||
        record.title ||
        "video",
      )}`,

    title: record.title || record.name || "Untitled",

    thumbnail:
      record.thumbnail ||
      record.thumbnailUrl ||
      "",

    default_quality_url:
      record.default_quality_url ||
      record.contentUrl ||
      record.video ||
      record.hd_quality ||
      record.uhd_quality ||
      record.low_quality ||
      "",
  })) as ApiVideo[];
}

/* POCKETBASE FETCH */

async function getRecords(
  collection: string,
  {
    page = 1,
    perPage = 100,
    filter = "",
  }: {
    page?: number;
    perPage?: number;
    filter?: string;
  } = {},
): Promise<PBResponse> {
  const params = new URLSearchParams({
    page: String(page),
    perPage: String(perPage),
  });

  if (filter) {
    params.set("filter", filter);
  }

  const response = await fetch(
    `${API}/api/collections/${collection}/records?${params}`,
  );

  if (!response.ok) {
    throw new Error(
      `PocketBase error: ${response.status} ${response.statusText}`,
    );
  }

  return response.json();
}

/* FETCH ALL RECORDS */

async function getAllRecords(
  collection: string,
): Promise<PBRecord[]> {
  const first = await getRecords(collection, {
    page: 1,
    perPage: 500,
  });

  const records = [...first.items];

  const remainingPages = Array.from(
    { length: Math.max(0, first.totalPages - 1) },
    (_, index) => index + 2,
  );

  const pages = await Promise.all(
    remainingPages.map((page) =>
      getRecords(collection, {
        page,
        perPage: 500,
      }),
    ),
  );

  pages.forEach((page) => {
    records.push(...page.items);
  });

  return records;
}

/* RANDOM SHUFFLE */

function shuffleVideos<T>(videos: T[]): T[] {
  const shuffled = [...videos];

  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));

    [shuffled[i], shuffled[j]] = [
      shuffled[j],
      shuffled[i],
    ];
  }

  return shuffled;
}

/* VALID VIDEO FILTER */

function isValidVideo(record: PBRecord) {
  return Boolean(
    record.default_quality_url ||
    record.contentUrl ||
    record.video ||
    record.hd_quality ||
    record.uhd_quality ||
    record.low_quality
  );
}

/* HEALTH CHECK */

export async function fetchHealth() {
  const response = await fetch(`${API}/api/health`);

  if (!response.ok) {
    throw new Error("PocketBase is unreachable");
  }

  return response.json();
}

/* HOMEPAGE: 300 RANDOM SHORTS */

export async function fetchHome(limit = 300) {
  const records = await getAllRecords(
    COLLECTIONS.shorts,
  );

  const validRecords = records.filter(isValidVideo);

  const videos = shuffleVideos(
    withIds(validRecords),
  ).slice(0, limit);

  return {
    count: videos.length,
    videos,
  };
}

/* CATEGORY: SEARCH SHORTS BY CATEGORY */

export async function fetchCategory(
  category: string,
  limit = 30,
) {
  const escaped = category
    .replace(/\\/g, "\\\\")
    .replace(/"/g, '\\"');

  const records = await getRecords(
    COLLECTIONS.shorts,
    {
      page: 1,
      perPage: limit,
      filter: `category = "${escaped}"`,
    },
  );

  const validRecords = records.items.filter(isValidVideo);

  return {
    count: records.totalItems,
    videos: withIds(validRecords),
  };
}

/* SEARCH: ORIGINAL RENDER API */

export async function fetchSearch(
  q: string,
  {
    pages = 3,
    limit = 20,
  }: {
    pages?: number | "all";
    limit?: number;
  } = {},
) {
  const response = await fetch(
    `${SEARCH_API}/api/search?q=${encodeURIComponent(q)}&pages=${pages}&limit=${limit}`,
  );

  const text = await response.text();

  if (!response.ok) {
    throw new Error(
      `Search API failed: ${response.status} ${response.statusText}`,
    );
  }

  let data: ListResponse;

  try {
    data = JSON.parse(text) as ListResponse;
  } catch {
    throw new Error("Search API returned invalid JSON");
  }

  if (!data.success) {
    throw new Error(data.error || "Search API error");
  }

  return {
    count: data.count ?? 0,
    videos: withIds((data.videos ?? []) as PBRecord[]),
  };
}

/* SHORTS */

export async function fetchShorts(limit = 30) {
  const records = await getRecords(
    COLLECTIONS.shorts,
    {
      page: 1,
      perPage: limit,
    },
  );

  const validRecords = records.items.filter(isValidVideo);

  return {
    count: records.totalItems,
    videos: withIds(validRecords),
  };
}

/* DURATION FORMATTER */

export function formatDuration(iso: string) {
  const match =
    /^PT(\d+)H(\d+)M(\d+)S$/.exec(iso ?? "");

  if (!match) {
    return iso || "—";
  }

  const hours = Number(match[1]);

  const mm = String(
    Number(match[2]),
  ).padStart(2, "0");

  const ss = String(
    Number(match[3]),
  ).padStart(2, "0");

  return hours
    ? `${hours}:${mm}:${ss}`
    : `${mm}:${ss}`;
}