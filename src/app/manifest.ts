import type {MetadataRoute} from 'next';

export default function manifest(): MetadataRoute.Manifest {
	return {
		name: 'Rubens — the art of travel',
		short_name: 'Rubens',
		description:
			'Travel agency «Rubens» in Volkovysk, Belarus: curated tours, excursions, visa and document help since 2012.',
		start_url: '/ru',
		display: 'standalone',
		background_color: '#f2ede3',
		theme_color: '#f2ede3',
		lang: 'ru',
		icons: [
			{src: '/brand/icon.png', sizes: '512x512', type: 'image/png'},
			{src: '/brand/apple-icon.png', sizes: '180x180', type: 'image/png'},
			{src: '/brand/favicon.svg', sizes: 'any', type: 'image/svg+xml'},
		],
	};
}
