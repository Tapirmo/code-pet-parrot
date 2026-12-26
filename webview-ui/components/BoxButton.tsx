import { type Ref, useState } from 'react';

interface BoxButtonProps {
	ref: Ref<HTMLButtonElement>;
	content: 'food' | 'water';
	label: string;
	reduceMotion: boolean;
	onFill: () => void;
}

/** Invisible button over a box in the picture. PetRoom puts it in place. */
export function BoxButton({ ref, content, label, reduceMotion, onFill }: BoxButtonProps) {
	/** Counts clicks, so that every one drops something new. */
	const [fills, setFills] = useState(0);
	return (
		<button
			type="button"
			className="box-button"
			ref={ref}
			title={label}
			aria-label={label}
			onClick={() => {
				setFills(fills + 1);
				onFill();
			}}
		>
			{fills > 0 && !reduceMotion && (
				<span key={fills} className={`falling ${content}`} aria-hidden="true"><i /><i /><i /><i /><i /></span>
			)}
		</button>
	);
}
