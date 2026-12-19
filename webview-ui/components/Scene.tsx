import type { ReactNode } from 'react';

/** The room: perch, food box and water box. Children are drawn between the perch and the boxes. */
export function Scene({ children }: { children: ReactNode }) {
	return (
		<svg className="scene" viewBox="0 0 240 250">
			<g aria-hidden="true">
				<rect x="8" y="192" width="224" height="11" rx="5.5" fill="#b07b4f" />
				<path d="M16 195.500H222" stroke="#cf9c6c" strokeWidth="2.5" strokeLinecap="round" />
				<path d="M62 199h16M166 199h12" stroke="#8e5f3a" strokeWidth="1.5" strokeLinecap="round" />
			</g>
			{children}
			<g aria-hidden="true">
				{/* Food box */}
				<path d="M14 184q6-11 13-7 7-8 13 0 9-3 12 7z" fill="#e3b55b" />
				<g fill="#b9843a">
					<circle cx="24" cy="181" r="1.8" />
					<circle cx="34" cy="178" r="1.8" />
					<circle cx="43" cy="181" r="1.8" />
				</g>
				<path d="M9 183h48l-5 25q-1 4-5 4H19q-4 0-5-4z" fill="#ef8f7a" />
				<rect x="7" y="181" width="52" height="6" rx="3" fill="#f7ab99" />
				{/* Water box */}
				<path d="M183 183h48l-5 25q-1 4-5 4h-28q-4 0-5-4z" fill="#d3ebf7" />
				<path d="M184.5 190h45l-3.5 18q-1 4-5 4h-28q-4 0-5-4z" fill="#6fbbe6" />
				<path d="M192 195h12" stroke="#c5e7f8" strokeWidth="2.5" strokeLinecap="round" />
				<rect x="181" y="181" width="52" height="6" rx="3" fill="#a9d6ec" />
			</g>
		</svg>
	);
}
