import { useEffect, useState } from 'react';

function isNight(): boolean {
	const { classList } = document.body;
	return classList.contains('vscode-dark')
		|| (classList.contains('vscode-high-contrast') && !classList.contains('vscode-high-contrast-light'));
}

/** Follows the VS Code colour theme, which the webview only exposes as a class on <body>. */
export function useNightTheme(): boolean {
	const [night, setNight] = useState(isNight);
	useEffect(() => {
		const observer = new MutationObserver(() => setNight(isNight()));
		observer.observe(document.body, { attributes: true, attributeFilter: ['class'] });
		return () => observer.disconnect();
	}, []);
	return night;
}
