const ROMAN: Array<[number, string]> = [
	[1000, 'M'],
	[900, 'CM'],
	[500, 'D'],
	[400, 'CD'],
	[100, 'C'],
	[90, 'XC'],
	[50, 'L'],
	[40, 'XL'],
	[10, 'X'],
	[9, 'IX'],
	[5, 'V'],
	[4, 'IV'],
	[1, 'I'],
];

/**
 * Catalogue numeral: converts the numeric indexes that live in the message
 * catalogues (`02`, `07`) into Roman numerals for the museum-label layout.
 * Non-numeric input is returned unchanged.
 */
export function toRoman(value: string): string {
	const numeric = Number(value);
	if (!Number.isInteger(numeric) || numeric <= 0 || numeric >= 4000) return value;

	let remaining = numeric;
	let roman = '';
	for (const [amount, glyph] of ROMAN) {
		while (remaining >= amount) {
			roman += glyph;
			remaining -= amount;
		}
	}
	return roman;
}
