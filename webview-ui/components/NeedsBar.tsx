import type { Needs } from '../../src/shared/messages';

const BARS = [['food', '飼料'], ['water', '水']] as const;

export function NeedsBar({ needs }: { needs: Needs }) {
	return (
		<section className="needs" aria-label="鸚鵡的飼料與水">
			{BARS.map(([key, name]) => (
				<div key={key} className="need">
					<span>{name}</span>
					<div className="need-track" role="meter" aria-label={name} aria-valuemin={0} aria-valuemax={100} aria-valuenow={needs[key]}>
						<div className={`need-level ${key}`} style={{ width: `${needs[key]}%` }} />
					</div>
				</div>
			))}
		</section>
	);
}
