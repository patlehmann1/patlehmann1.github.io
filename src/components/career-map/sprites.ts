import type { CareerStop } from "@/content/career";

export const SPRITE_COLORS = {
  p: "fill-primary",
  f: "fill-foreground",
  m: "fill-muted-foreground",
  b: "fill-background",
};

export const STOP_SPRITES: Record<CareerStop["id"], string[]> = {
  gas: [
    ".....p......",
    "....pp......",
    "....ppp.p...",
    "..p.pppppp..",
    "..pppppppp..",
    ".pppppfpppp.",
    ".ppppffpppp.",
    ".pppffffppp.",
    ".pppffffppp.",
    "..pppffppp..",
    "...mmmmmm...",
    ".mmmmmmmmmm.",
  ],
  bootcamp: [
    "............",
    ".ffffffffff.",
    ".fbbbbbbbbf.",
    ".fbpbbbbbbf.",
    ".fbbpbbbbbf.",
    ".fbpbbppbbf.",
    ".fbbbbbbbbf.",
    ".ffffffffff.",
    "............",
    "mmmmmmmmmmmm",
    "mfmfmfmfmfmm",
    "mmmmmmmmmmmm",
  ],
  homes: [
    ".....pp.....",
    "....pppp.mm.",
    "...ppppppmm.",
    "..ppppppppm.",
    ".pppppppppp.",
    "pppppppppppp",
    ".ffffffffff.",
    ".fmmffffmmf.",
    ".fmmfppfmmf.",
    ".ffffppffff.",
    ".ffffppffff.",
    ".ffffppffff.",
  ],
  "global-payments": [
    "...ffffff...",
    "...fmmmmf...",
    "...fmmmmf...",
    ".pppppppppp.",
    ".pbbbbbbbbp.",
    ".pbbbbbbbbp.",
    ".pppppppppp.",
    ".pfpfpfpfpp.",
    ".pppppppppp.",
    ".pfpfpfpfpp.",
    ".pppppppppp.",
    "mmmmmmmmmmmm",
  ],
  opm: [
    ".....pp.....",
    ".....mm.....",
    "....ffff....",
    "...ffffff...",
    "..ffffffff..",
    ".mmmmmmmmmm.",
    "ffffffffffff",
    ".f.ff..ff.f.",
    ".f.ff..ff.f.",
    ".f.ff..ff.f.",
    "ffffffffffff",
    "mmmmmmmmmmmm",
  ],
};

export const STAR_SPRITE = [
  "..p..",
  ".ppp.",
  "ppppp",
  ".ppp.",
  "..p..",
];

export const WALKER_COLORS = {
  h: "fill-[#b4532a]",
  s: "fill-[#f0c3a0]",
  t: "fill-primary",
  l: "fill-foreground",
};

const WALKER_BODY = [
  "..hhhh..",
  ".hhhhhh.",
  ".hhsssh.",
  "..ssss..",
  "..tttt..",
  ".tttttt.",
  ".stttts.",
  "..tttt..",
];

export const WALKER_FRAMES = [
  [...WALKER_BODY, "..l..l..", "..l..l.."],
  [...WALKER_BODY, "...ll...", "...ll..."],
];
