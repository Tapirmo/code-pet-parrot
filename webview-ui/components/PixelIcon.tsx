import { memo } from 'react';
import type { PixelImage } from '../pixel/icons';

/** CSS pixels per art pixel, the same as in the room. */
const PIXEL_SIZE = 2;

/** Decorative: whatever contains it has to provide the label. */
export const PixelIcon = memo(function PixelIcon({ image: { rows, palette } }: { image: PixelImage }) {
	const width = rows[0].length;
	const height = rows.length;
	return (
		<svg
			className="pixel-icon"
			width={width * PIXEL_SIZE}
			height={height * PIXEL_SIZE}
			viewBox={`0 0 ${width} ${height}`}
			shapeRendering="crispEdges"
			aria-hidden="true"
		>
			{Object.entries(palette).map(([key, color]) => (
				<path key={key} fill={color} d={outlinePixels(rows, key)} />
			))}
		</svg>
	);
});

/** One path for all pixels of a colour. Neighbours in a row are joined. */
function outlinePixels(rows: string[], key: string): string {
	return rows.flatMap((row, y) =>
		[...row.matchAll(new RegExp(`${key}+`, 'g'))].map(({ index, 0: { length } }) => `M${index} ${y}h${length}v1h-${length}z`),
	).join('');
}
