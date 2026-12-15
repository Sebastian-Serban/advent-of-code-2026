import fs from "node:fs";

const outPut = [];

const matchPattern = (barcode, pattern) => {
	let patternIndex = 0;

	for (
		let characterIndex = 0;
		characterIndex < barcode.length;
		characterIndex++
	) {
		const character = barcode[characterIndex];

		if (character !== "?" && pattern[patternIndex] !== character) {
			return false;
		}

		patternIndex = (patternIndex + 1) % pattern.length;
	}

	return true;
};

const buildPatterns = (length, characters, used = null) => {
	if (length === 0) {
		return [[]];
	}

	if (!used) {
		used = characters.map(() => false);
	}

	return characters.flatMap((character, index) => {
		if (used[index]) {
			return [];
		}

		used[index] = true;

		const patterns = buildPatterns(length - 1, characters, used).map(
			(pattern) => [character, ...pattern],
		);

		used[index] = false;

		return patterns;
	});
};

const findPatterns = (barcode) => {
	const characters = barcode.map((character) =>
		character !== "?" ? character : "r",
	);

	if (characters.length === 0) {
		return 1;
	}

	for (let i = 0; i < barcode.length; i++) {
		const patterns = buildPatterns(i + 1, characters);

		for (const pattern of patterns) {
			if (matchPattern(barcode, pattern)) {
				outPut.push(
					`barcode: ${barcode}, pattern: ${pattern}, patternlength: ${i + 1}\n`,
				);

				return i + 1;
			}
		}
	}

	outPut.push(`barcode: ${barcode}, patternlength: ${barcode.length}\n`);

	return barcode.length;
};

const countInstuctions = (barcodes) => {
	let res = 0;

	for (const barcode of barcodes) {
		res += findPatterns(barcode);
	}

	return res;
};

const main = () => {
	fs.readFile("data.txt", { encoding: "utf8" }, (err, data) => {
		if (err) {
			return err;
		}

		const barcodes = [data.split("").filter((item) => item !== "\n")]

		console.log(
			countInstuctions(barcodes),
			barcodes.reduce((prev, next) => prev + next.length, 0),
		);

		fs.writeFile(
			"./output.txt",
			outPut.toString(),
			{ encoding: "utf8" },
			() => {},
		);
	});
};

main();
