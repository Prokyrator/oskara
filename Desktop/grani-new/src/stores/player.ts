import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

export const usePlayerStore = defineStore('player', () => {
    const name = ref('')
    const level = ref(1)
    const exp = ref(0)
    const maxExp = ref(100)
    const str = ref(1)
    const dex = ref(1)
    const int = ref(1)
    const vit = ref(1)
    const freePoints = ref(10)
    const hp = ref(15)
    const gold = ref(0)
    const crystals = ref(0)
    const weight = ref(0)
    const maxWeight = ref(100)
    const col = ref(5)
    const row = ref(6)

    const maxHp = computed(() => vit.value * 5 + level.value * 10)
    const accuracy = computed(() => 100 + int.value * 5)
    const crit = computed(() => str.value * 5)
    const evasion = computed(() => dex.value * 5)
    const minDamage = computed(() => 1 + int.value)
    const maxDamage = computed(() => 5 + str.value)
    const armorHead = ref(0)
    const armorArms = ref(0)
    const armorBody = ref(0)
    const armorBelt = ref(0)
    const armorLegs = ref(0)

    function addStat(stat: 'str' | 'dex' | 'int' | 'vit') {
        if (freePoints.value <= 0) return
        if (stat === 'str') str.value++
        if (stat === 'dex') dex.value++
        if (stat === 'int') int.value++
        if (stat === 'vit') vit.value++
        freePoints.value--
        saveToStorage()
    }

    function removeStat(stat: 'str' | 'dex' | 'int' | 'vit') {
        const val = stat === 'str' ? str.value : stat === 'dex' ? dex.value : stat === 'int' ? int.value : vit.value
        if (val <= 1) return
        if (stat === 'str') str.value--
        if (stat === 'dex') dex.value--
        if (stat === 'int') int.value--
        if (stat === 'vit') vit.value--
        freePoints.value++
        saveToStorage()
    }

    function resetStats() {
        const total = (str.value - 1) + (dex.value - 1) + (int.value - 1) + (vit.value - 1)
        str.value = 1; dex.value = 1; int.value = 1; vit.value = 1
        freePoints.value += total
        saveToStorage()
    }

    function loadFromStorage() {
        const saved = localStorage.getItem('grani_player')
        if (saved) {
            const data = JSON.parse(saved)
            
            name.value = data.name; level.value = data.level; exp.value = data.exp
            maxExp.value = data.maxExp; str.value = data.str; dex.value = data.dex
            int.value = data.int; vit.value = data.vit; freePoints.value = data.freePoints || 10
            hp.value = data.hp; gold.value = data.gold; crystals.value = data.crystals
            weight.value = data.weight; maxWeight.value = data.maxWeight
            col.value = data.col; row.value = data.row
            armorHead.value = data.armorHead || 0; armorArms.value = data.armorArms || 0
            armorBody.value = data.armorBody || 0; armorBelt.value = data.armorBelt || 0
            armorLegs.value = data.armorLegs || 0
            return true
        }
        return false
    }

    function saveToStorage() {
        localStorage.setItem('grani_player', JSON.stringify({
            name: name.value, level: level.value, exp: exp.value, maxExp: maxExp.value,
            str: str.value, dex: dex.value, int: int.value, vit: vit.value,
            freePoints: freePoints.value, hp: hp.value, gold: gold.value,
            crystals: crystals.value, weight: weight.value, maxWeight: maxWeight.value,
            col: col.value, row: row.value,
            armorHead: armorHead.value, armorArms: armorArms.value,
            armorBody: armorBody.value, armorBelt: armorBelt.value, armorLegs: armorLegs.value
        }))
    }

    function createPlayer(playerName: string) {
        name.value = playerName
        hp.value = maxHp.value
        saveToStorage()
    }

    return {
        name, level, exp, maxExp, str, dex, int, vit, freePoints,
        hp, maxHp, gold, crystals, weight, maxWeight, col, row,
        accuracy, crit, evasion, minDamage, maxDamage,
        armorHead, armorArms, armorBody, armorBelt, armorLegs,
        addStat, removeStat, resetStats, loadFromStorage, saveToStorage, createPlayer
    }
})