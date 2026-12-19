import type { Background } from '../../src/shared/messages';

const NAMES: Record<Background, string> = { home: '家', forest: '森林', none: '無' };

export function BackgroundButton({ background, onClick }: { background: Background; onClick: () => void }) {
	const label = `切換背景（目前：${NAMES[background]}）`;
	return (
		<button type="button" className="background-button" title={label} aria-label={label} onClick={onClick}>
			{/* A framed landscape on a 12 x 12 pixel grid */}
			<svg viewBox="0 0 12 12" shapeRendering="crispEdges" fill="currentColor" aria-hidden="true">
				<path d="M0 1h12v10H0zM1 2v8h10V2z" fillRule="evenodd" />
				<path d="M8 3h2v2H8zM2 9V7h1V6h1V5h1v1h1v1h1v1h1V7h1v1h1v1z" />
			</svg>
		</button>
	);
}
