type JsonLdProps = {
	data: Record<string, unknown>;
};

/** Renders JSON-LD structured data with `<` escaped to avoid injecting markup. */
export default function JsonLd({data}: JsonLdProps) {
	return (
		<script
			type="application/ld+json"
			dangerouslySetInnerHTML={{__html: JSON.stringify(data).replace(/</g, '\\u003c')}}
		/>
	);
}
