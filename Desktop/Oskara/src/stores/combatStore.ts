import { defineStore } from 'pinia'
import { ref } from 'vue'
import { usePlayerStore } from './player'
import { useChronicleStore } from './chronicleStore'

export const useCombatStore = defineStore('combat', () => {
    const monster = ref<any>(null)
    const playerTargets = ref<string[]>([])
    const playerBlocks = ref<string[]>([])
    const monsterTargets = ref<string[]>([])
    const monsterBlocks = ref<string[]>([])
    const log = ref<string[]>([])
    const turn = ref(1)
    const ended = ref(false)
    const inCombat = ref(false)

    const zones = ['head', 'arms', 'body', 'belt', 'legs']
    const zoneNames: Record<string, string> = { head: 'Голова', arms: 'Руки', body: 'Тело', belt: 'Пояс', legs: 'Ноги' }

    function startCombat(m: any) {
        monster.value = { ...m, maxHp: m.hp }
        playerTargets.value = []
        playerBlocks.value = []
        monsterTargets.value = []
        monsterBlocks.value = []
        log.value = [`⚔️ Бой начат! Против ${m.name}.`]
        turn.value = 1
        ended.value = false
        inCombat.value = true
    }

    function executeTurn() {
        if (!monster.value || ended.value) return
        const p = usePlayerStore()
        const chronicle = useChronicleStore()
        log.value.push(`--- Ход ${turn.value} ---`)

        for (const target of playerTargets.value) {
            const hitChance = Math.max(5, Math.min(95, p.accuracy - monster.value.evasion))
            if (Math.random() * 100 > hitChance) {
                log.value.push(`❌ ${p.name} промахнулся!`)
                continue
            }
            if (monsterBlocks.value.includes(target)) {
                log.value.push(`🛡️ ${p.name} пытался ударить в ${zoneNames[target]}, но монстр заблокировал.`)
                continue
            }
            const isCrit = Math.random() * 100 < p.crit
            let dmg = p.minDamage + Math.floor(Math.random() * (p.maxDamage - p.minDamage + 1))
            if (isCrit) dmg = Math.floor(dmg * 2)
            let armor = 0
            if (target === 'head') armor = monster.value.armorHead
            if (target === 'arms') armor = monster.value.armorArms
            if (target === 'body') armor = monster.value.armorBody
            if (target === 'belt') armor = monster.value.armorBelt
            if (target === 'legs') armor = monster.value.armorLegs
            dmg = Math.max(0, dmg - armor)
            let msg = `⚔️ ${p.name} наносит ${dmg} урона`
            if (isCrit) msg += ' (КРИТ!)'
            msg += ` в ${zoneNames[target]}.`
            log.value.push(msg)
            monster.value.hp -= dmg
        }

        if (monster.value.hp <= 0) {
            log.value.push(`💀 ${monster.value.name} побеждён!`)
            p.gold += monster.value.loot?.gold || 0
            p.exp += monster.value.level * 5
            p.saveToStorage()
            ended.value = true
            chronicle.addFight(`${p.name} напал на ${monster.value.name} и победил!`, [...log.value])
            return
        }

        for (const target of monsterTargets.value) {
            const hitChance = Math.max(5, Math.min(95, monster.value.accuracy - p.evasion))
            if (Math.random() * 100 > hitChance) {
                log.value.push(`❌ ${monster.value.name} промахнулся!`)
                continue
            }
            if (playerBlocks.value.includes(target)) {
                log.value.push(`🛡️ ${monster.value.name} пытался ударить в ${zoneNames[target]}, но ты заблокировал.`)
                continue
            }
            const isCrit = Math.random() * 100 < monster.value.crit
            let dmg = monster.value.minDamage + Math.floor(Math.random() * (monster.value.maxDamage - monster.value.minDamage + 1))
            if (isCrit) dmg = Math.floor(dmg * 2)
            let armor = 0
            if (target === 'head') armor = p.armorHead
            if (target === 'arms') armor = p.armorArms
            if (target === 'body') armor = p.armorBody
            if (target === 'belt') armor = p.armorBelt
            if (target === 'legs') armor = p.armorLegs
            dmg = Math.max(0, dmg - armor)
            let msg = `👊 ${monster.value.name} наносит ${dmg} урона`
            if (isCrit) msg += ' (КРИТ!)'
            msg += ` в ${zoneNames[target]}.`
            log.value.push(msg)
            p.hp -= dmg
        }

        if (p.hp <= 0) {
            log.value.push(`☠️ ${p.name} пал в бою...`)
            p.hp = 1
            p.saveToStorage()
            ended.value = true
            chronicle.addFight(`${p.name} напал на ${monster.value.name} и проиграл...`, [...log.value])
        }
        turn.value++
    }

    function closeCombat() {
        inCombat.value = false
        monster.value = null
    }

    return { monster, playerTargets, playerBlocks, monsterTargets, monsterBlocks, log, turn, ended, inCombat, zones, zoneNames, startCombat, executeTurn, closeCombat }
})