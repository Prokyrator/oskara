import { defineStore } from 'pinia'
import { ref } from 'vue'
import { usePlayerStore } from './player'

export const useChronicleStore = defineStore('chronicle', () => {
    const eventsLog = ref<string[]>([])
    const consoleLog = ref<string[]>([])
    const fightLogs = ref<{ summary: string; fullLog: string[] }[]>([])
    const activeTab = ref<'events' | 'console' | 'fights'>('events')
    const consoleInput = ref('')

    function addEvent(msg: string) {
        const time = new Date().toLocaleTimeString().slice(0, 5)
        eventsLog.value.push(`[${time}] ${msg}`)
        if (eventsLog.value.length > 200) eventsLog.value.shift()
        save()
    }

    function addConsole(msg: string) {
        consoleLog.value.push(msg)
        if (consoleLog.value.length > 200) consoleLog.value.shift()
        save()
    }

    function addFight(summary: string, fullLog: string[]) {
        fightLogs.value.push({ summary, fullLog })
        if (fightLogs.value.length > 50) fightLogs.value.shift()
        save()
    }

    function executeCommand(cmd: string) {
        addConsole(`> ${cmd}`)
        const parts = cmd.trim().split(/\s+/)
        if (!parts[0].startsWith('/')) {
            addConsole('❌ Команды начинаются с /')
            return
        }

        const p = usePlayerStore()
        const command = parts[0].toLowerCase()

        switch (command) {
            case '/help':
                addConsole('/gold <сумма> /exp <сумма> /heal /tp <col> <row> /stats')
                break
            case '/gold':
                const g = parseInt(parts[1])
                if (isNaN(g)) { addConsole('❌ /gold <сумма>'); break }
                p.gold += g; p.saveToStorage()
                addConsole(`✅ Добавлено ${g} золота. Всего: ${p.gold}`)
                break
            case '/exp':
                const e = parseInt(parts[1])
                if (isNaN(e)) { addConsole('❌ /exp <сумма>'); break }
                p.exp += e; p.saveToStorage()
                addConsole(`✅ Добавлено ${e} опыта.`)
                break
            case '/heal':
                p.hp = p.maxHp; p.saveToStorage()
                addConsole(`✅ HP восстановлено.`)
                break
            case '/tp':
                const col = parseInt(parts[1]), row = parseInt(parts[2])
                if (isNaN(col) || isNaN(row)) { addConsole('❌ /tp <col> <row>'); break }
                p.col = col; p.row = row; p.saveToStorage()
                addConsole(`✅ Телепорт на ${col}:${row}`)
                break
            case '/stats':
                addConsole(`Сила:${p.str} Ловк:${p.dex} Инт:${p.int} Вын:${p.vit} HP:${p.hp}/${p.maxHp} Урон:${p.minDamage}-${p.maxDamage} Золото:${p.gold} Уровень:${p.level}`)
                break
            default:
                addConsole(`❌ Неизвестная команда: ${command}`)
        }
    }

    function save() {
        localStorage.setItem('grani_chronicle', JSON.stringify({
            events: eventsLog.value.slice(-200),
            console: consoleLog.value.slice(-200),
            fights: fightLogs.value.slice(-50)
        }))
    }

    function load() {
        const saved = localStorage.getItem('grani_chronicle')
        if (saved) {
            const data = JSON.parse(saved)
            eventsLog.value = data.events || []
            consoleLog.value = data.console || []
            fightLogs.value = data.fights || []
        }
    }

    return { eventsLog, consoleLog, fightLogs, activeTab, consoleInput, addEvent, addConsole, addFight, executeCommand, load }
})