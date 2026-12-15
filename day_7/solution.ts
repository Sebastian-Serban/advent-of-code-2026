import fs from "node:fs";

type Coordinate = { x: number; y: number };

type DirectCoordinateFunc = () => Coordinate;

type OffsetCoordinateFunc = (
	coordinate: (key: string) => Coordinate,
) => Coordinate;

type BetweenCoordinateFunc = (
	coordinate1: (key: string) => Coordinate,
	coordinate2: (key: string) => Coordinate,
) => Coordinate;

type CoordinateFunc =
	| DirectCoordinateFunc
	| OffsetCoordinateFunc
	| BetweenCoordinateFunc;

type Instructions = Map<string, CoordinateFunc>;

const parseInstruction = (instruction: string): [string, CoordinateFunc] => {
	const [key, ...tokens] = instruction.split(" ");

	if (tokens[1] === "at") {
		const [x, y] = tokens[2]!.split(",").map(Number);

		return [
			key!,
			() => {
				return { x: x ?? 0, y: y ?? 0 };
			},
		];
	} else if (tokens[1] === "between") {
		return [
			key!,
			(getCoordinate1, getCoordinate2) => {
				// console.log("diddenbluden");
				const coordinate1 = getCoordinate1(tokens[2]!);
				const coordinate2 = getCoordinate2(tokens[4]!);

				/* console.log({
					x: Math.floor((coordinate1.x + coordinate2.x) / 2),
					y: Math.floor((coordinate1.y + coordinate2.y) / 2),
				}); */

				return {
					x: Math.floor((coordinate1.x + coordinate2.x) / 2),
					y: Math.floor((coordinate1.y + coordinate2.y) / 2),
				};
			},
		];
	} else if (tokens[2] === "from") {
		const [dx, dy] = tokens[1]?.split(",").map(Number) ?? [];

		// console.log(tokens[1], dx, dy);

		const relation = tokens[3]!;

		return [
			key!,
			(getCoordinate: (key: string) => Coordinate) => {
				// console.log("diddenbluden", relation, tokens);
				const { x, y } = getCoordinate(relation);

				/* console.log({
					x: x + (dx ?? 0),
					y: y + (dy ?? 0),
				}); */

				return {
					x: x + (dx ?? 0),
					y: y + (dy ?? 0),
				};
			},
		];
	}

	return ["diddy", () => ({ x: 67, y: 67 })];
};

const solve = (instructions: Instructions) => {
	const shovel = instructions.get("SHOVEL")!;

	const walk = (instruction: CoordinateFunc | Coordinate): Coordinate => {
		if (typeof instruction === "object") {
			return instruction;
		}

		// console.log(instruction)

		return instruction(
			(key) => {
				return walk(instructions.get(key)!);
			},
			(key) => {
				return walk(instructions.get(key)!);
			},
		);
	};

	console.log(
		/* walk(instructions.get("GDKSGJ")!), */
		walk(shovel),
		/* walk(instructions.get("D")!), */
	);
};

const main = () => {
	const lines = fs
		.readFileSync("data.txt", { encoding: "utf8" })
		.trim()
		.split("\n");

	const instructions = new Map();

	lines.forEach((line) => {
		const [key, func] = parseInstruction(line);

		/* const funcs = instructions.get(key);

		if (!funcs) {
			instructions.set(key, [func]);
		} else {
			funcs.push(func);
		} */

		/* if (key === "GDKSGJ" && !!instructions.get(key)) return; */

		instructions.set(key, func);
	});

	// console.log(instructions.get("GDKSGJ"));

	solve(instructions);
};

main();
