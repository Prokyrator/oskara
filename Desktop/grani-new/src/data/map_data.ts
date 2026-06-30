// ==============================================================
// map_data.ts — ДАННЫЕ КАРТЫ
// ==============================================================

export type TileType = 'grass' | 'water' | 'forest' | 'mountain' | 'road';
export type MapObject = 'tree' | 'mushroom' | 'chest' | null;

export interface Tile {
    type: TileType;
    object: MapObject;
    zones: string[];
}

export interface ZoneInfo {
    id: string;
    name: string;
    col: number;
    row: number;
}

export const MAP_COLS = 50;
export const MAP_ROWS = 50;

export const ZONES: ZoneInfo[] = [
    { id: 'forest', name: 'Лес', col: 35, row: 10 },
    { id: 'swamp', name: 'Болото', col: 10, row: 35 },
    { id: 'mountains', name: 'Горы', col: 30, row: 40 },
    { id: 'graveyard', name: 'Погост', col: 45, row: 25 }
];

export function generateMap(): Tile[][] {
    const map: Tile[][] = [];

    for (let row = 0; row < MAP_ROWS; row++) {
        map[row] = [];
        for (let col = 0; col < MAP_COLS; col++) {
            map[row][col] = { type: 'grass', object: null, zones: ['wilderness'] };
        }
    }

    for (const z of ZONES) {
        for (let dr = -3; dr <= 3; dr++) {
            for (let dc = -3; dc <= 3; dc++) {
                const r = z.row + dr;
                const c = z.col + dc;
                if (r >= 0 && r < MAP_ROWS && c >= 0 && c < MAP_COLS) {
                    if (!map[r][c].zones.includes(z.id)) {
                        map[r][c].zones.push(z.id);
                    }
                    map[r][c].type = 'grass';
                    if (Math.abs(dr) <= 1 && Math.abs(dc) <= 1) {
                        map[r][c].type = 'road';
                    }
                }
            }
        }
    }

    // Город
    const cityCells = [{ col: 4, row: 5 }, { col: 5, row: 5 }, { col: 4, row: 6 }, { col: 5, row: 6 }];
    for (const c of cityCells) {
        map[c.row][c.col].zones = ['city'];
        map[c.row][c.col].type = 'road';
    }
    // Деревня
    map[18][17].zones = ['village'];
    map[18][17].type = 'road';

    return map;
}

export function isWalkable(tile: Tile): boolean {
    return tile.type === 'grass' || tile.type === 'road';
}