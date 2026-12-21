interface PixelSpriteProps {
  rows: string[];
  colors: Record<string, string>;
  x: number;
  y: number;
  pixelSize?: number;
}

/** Draws SVG rects from character art. Characters without an entry in `colors` are skipped. */
export function PixelSprite({ rows, colors, x, y, pixelSize = 2 }: PixelSpriteProps) {
  return rows.flatMap((row, rowIndex) =>
    [...row].map((character, columnIndex) =>
      colors[character] && (
        <rect
          key={`${rowIndex}-${columnIndex}`}
          x={x + columnIndex * pixelSize}
          y={y + rowIndex * pixelSize}
          width={pixelSize}
          height={pixelSize}
          className={colors[character]}
        />
      )
    )
  );
}
