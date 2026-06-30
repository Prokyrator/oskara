import { defineStore } from 'pinia'
import { ref } from 'vue'
import { useInventoryStore } from './inventoryStore'

interface Profession {
    id: string
    name: string
    level: number
    exp: number
    maxExp: number
    requiredTile: string | null
    requiredObject: string | null
    resourceItemId: string | null
}

export const useProfessionStore = defineStore('professions', () => {
    const professions = ref<Profession[]>([
        { id: 'lumberjack', name: 'Лесоруб', level: 1, exp: 0, maxExp: 100, requiredTile: 'forest', requiredObject: 'tree', resourceItemId: 'wood' },
        { id: 'fisherman', name: 'Рыбак', level: 1, exp: 0, maxExp: 100, requiredTile: 'water', requiredObject: null, resourceItemId: 'fish' },
        { id: 'cook', name: 'Повар', level: 1, exp: 0, maxExp: 100, requiredTile: null, requiredObject: null, resourceItemId: null },
        { id: 'blacksmith', name: 'Кузнец', level: 1, exp: 0, maxExp: 100, requiredTile: null, requiredObject: null, resourceItemId: null },
        { id: 'craftsman', name: 'Ремесленник', level: 1, exp: 0, maxExp: 100, requiredTile: null, requiredObject: null, resourceItemId: null }
    ])

    function useProfession(profId: string, tileType: string, tileObject: string | null): string {
        const prof = professions.value.find(p => p.id === profId)
        if (!prof) return 'Профессия не найдена.'
        if (prof.requiredTile && prof.requiredTile !== tileType) return `Нужен тип клетки: ${prof.requiredTile}.`
        if (prof.requiredObject && prof.requiredObject !== tileObject) return `Нужен объект: ${prof.requiredObject}.`

        if (prof.resourceItemId) {
            const inv = useInventoryStore()
            inv.addItem(prof.resourceItemId, 1 + Math.floor(prof.level / 3))
        }

        prof.exp += 10 + prof.level * 2
        while (prof.exp >= prof.maxExp) {
            prof.exp -= prof.maxExp
            prof.level++
            prof.maxExp = Math.floor(prof.maxExp * 1.5)
        }
        save()
        return `✅ ${prof.name}: действие выполнено (ур.${prof.level}).`
    }

    function save() {
        localStorage.setItem('grani_professions', JSON.stringify(professions.value))
    }
    function load() {
        const saved = localStorage.getItem('grani_professions')
        if (saved) professions.value = JSON.parse(saved)
    }

    return { professions, useProfession, load }
})