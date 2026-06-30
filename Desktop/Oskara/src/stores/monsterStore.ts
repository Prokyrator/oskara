import { defineStore } from 'pinia'
import { ref } from 'vue'
import { MAP_COLS, MAP_ROWS, isWalkable } from '../data/map_data.ts'
import type { Tile } from '../data/map_data.ts'

interface LivingMonster {
    instanceId: string
    templateId: string
    name: string
    type: string
    level: number
    hp: number
    maxHp: number
    accuracy: number
    crit: number
    evasion: number
    minDamage: number
    maxDamage: number
    armorHead: number
    armorArms: number
    armorBody: number
    armorBelt: number
    armorLegs: number
    perks: string[]
    loot: { gold: number; items: string[] }
    isElite: boolean
    isBoss: boolean
    aggressive: boolean
    aggressionChance: number
    zoneBindings: string[]
    groupSize: number
    col: number
    row: number
    alive: boolean
}

export const useMonsterStore = defineStore('monsters', () => {
    const livingMonsters = ref<LivingMonster[]>([])
    const nearbyMonsters = ref<LivingMonster[]>([])

    async function loadMonstersData(): Promise<any[]> {
        const resp = await fetch('/data/monsters.json')
        return await resp.json()
    }

    function initMonsters(gameMap: Tile[][]) {
        const saved = localStorage.getItem('grani_living_monsters')
        if (saved) {
            livingMonsters.value = JSON.parse(saved)
            return
        }
        loadMonstersData().then(templates => {
            livingMonsters.value = []
            for (const template of templates) {
                for (let i = 0; i < 3; i++) {
                    const candidates: { col: number; row: number }[] = []
                    for (let r = 0; r < MAP_ROWS; r++) {
                        for (let c = 0; c < MAP_COLS; c++) {
                            const tile = gameMap[r][c]
                            if (!isWalkable(tile)) continue
                            if (template.zoneBindings.some((z: string) => tile.zones.includes(z))) {
                                candidates.push({ col: c, row: r })
                            }
                        }
                    }
                    if (candidates.length === 0) continue
                    const pos = candidates[Math.floor(Math.random() * candidates.length)]
                    livingMonsters.value.push({
                        instanceId: template.id + '_' + i + '_' + Date.now(),
                        templateId: template.id,
                        name: template.name, type: template.type, level: template.level,
                        hp: template.hp, maxHp: template.hp,
                        accuracy: template.accuracy, crit: template.crit, evasion: template.evasion,
                        minDamage: template.minDamage, maxDamage: template.maxDamage,
                        armorHead: template.armorHead, armorArms: template.armorArms,
                        armorBody: template.armorBody, armorBelt: template.armorBelt, armorLegs: template.armorLegs,
                        perks: [...template.perks], loot: { ...template.loot },
                        isElite: template.isElite, isBoss: template.isBoss,
                        aggressive: template.aggressive, aggressionChance: template.aggressionChance,
                        zoneBindings: [...template.zoneBindings], groupSize: template.groupSize,
                        col: pos.col, row: pos.row, alive: true
                    })
                }
            }
            saveMonsters()
        })
    }

    function refreshNearby(col: number, row: number) {
        nearbyMonsters.value = livingMonsters.value.filter(m =>
            m.alive && m.col === col && m.row === row
        )
    }

    function saveMonsters() {
        localStorage.setItem('grani_living_monsters', JSON.stringify(livingMonsters.value))
    }

    function getMonster(instanceId: string): LivingMonster | undefined {
        return livingMonsters.value.find(m => m.instanceId === instanceId)
    }

    function killMonster(instanceId: string) {
        const m = getMonster(instanceId)
        if (m) m.alive = false
        saveMonsters()
    }

    return { livingMonsters, nearbyMonsters, initMonsters, refreshNearby, killMonster }
})