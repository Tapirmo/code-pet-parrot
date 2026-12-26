import type { Background } from '../../src/shared/messages';
import { PICTURES } from '../pixel/icons';
import { PixelIcon } from './PixelIcon';

const NAMES: Record<Background, string> = { home: '家', forest: '森林', none: '無' };

/** A framed picture of the current background. */
export function BackgroundButton({ background, onClick }: { background: Background; onClick: () => void }) {
	const label = `切換背景（目前：${NAMES[background]}）`;
	return (
		<button type="button" className="icon-button background-button" title={label} aria-label={label} onClick={onClick}>
			<PixelIcon image={PICTURES[background]} />
		</button>
	);
}
