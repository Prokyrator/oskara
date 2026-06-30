import { defineStore } from 'pinia'
import { ref } from 'vue'
import { generateMap, MAP_COLS, MAP_ROWS, isWalkable, ZONES } from '../data/map_data.ts'
import type { Tile } from '../data/map_data.ts'

export const useMapStore = defineStore('map', () => {
    const gameMap = ref<Tile[][]>(generateMap())

    function isWalkableTile(col: number, row: number): boolean {
        if (col < 0 || col >= MAP_COLS || row < 0 || row >= MAP_ROWS) return false
        return isWalkable(gameMap.value[row][col])
    }

    return { gameMap, isWalkableTile, MAP_COLS, MAP_ROWS, ZONES }
})