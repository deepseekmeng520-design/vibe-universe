export const width = 56
export const height = 36

const patterns = {
  glider: ['.O.', '..O', 'OOO'],
  blinker: ['OOO'],
  gun: [
    '........................O...........',
    '......................O.O...........',
    '............OO......OO............OO',
    '...........O...O....OO............OO',
    'OO........O.....O...OO..............',
    'OO........O...O.OO....O.O...........',
    '..........O.....O.......O...........',
    '...........O...O....................',
    '............OO......................',
  ],
  empty: [],
}
export type Pattern = keyof typeof patterns

export function seedPattern(name: Pattern) {
  const cells = new Uint8Array(width * height)
  const rows = patterns[name]
  const x0 = Math.floor((width - (rows[0]?.length ?? 0)) / 2)
  const y0 = Math.floor((height - rows.length) / 2)
  rows.forEach((row, y) => [...row].forEach((cell, x) => {
    if (cell === 'O') cells[(y + y0) * width + x + x0] = 1
  }))
  return cells
}
