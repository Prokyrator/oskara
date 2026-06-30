import { defineStore } from 'pinia'
import { ref } from 'vue'

interface Item {
    id: string
    name: string
    type: string
    slot: string | null
    effects: Record<string, number>
    stackable: boolean
    quantity: number
    twohand?: boolean
}

export const useInventoryStore = defineStore('inventory', () => {
    const inventory = ref<Item[]>([])
    const equipment = ref<Record<string, string | null>>({
        head: null, body: null, arms: null, belt: null, legs: null, feet: null,
        weapon1: null, weapon2: null,
        ring1: null, ring2: null, ring3: null, ring4: null, ring5: null,
        amulet: null
    })

    async function getItemData(itemId: string) {
        const resp = await fetch('/data/items.json')
        const items = await resp.json()
        return items.find((i: any) => i.id === itemId)
    }

    function addItem(itemId: string, qty: number = 1) {
        const existing = inventory.value.find(i => i.id === itemId && i.stackable)
        if (existing) {
            existing.quantity += qty
            save()
            return
        }
        getItemData(itemId).then(data => {
            inventory.value.push({
                id: itemId,
                name: data?.name || itemId,
                type: data?.type || 'misc',
                slot: data?.slot || null,
                effects: data?.effects || {},
                stackable: data?.type === 'potion' || data?.type === 'food',
                quantity: qty,
                twohand: data?.subtype === 'sword_2h' || data?.subtype === 'axe_2h'
            })
            save()
        })
    }

    function equipItem(itemId: string, slotKey: string) {
        const idx = inventory.value.findIndex(i => i.id === itemId)
        if (idx === -1) return 'Предмет не найден.'
        const item = inventory.value[idx]
        if (item.twohand && slotKey !== 'weapon1') return 'Двуручное только в первый слот.'
        if (slotKey === 'weapon1' && equipment.value.weapon1 && item.twohand) {
            // вернуть старый предмет в инвентарь
            if (equipment.value.weapon1) addItem(equipment.value.weapon1!)
        }
        equipment.value[slotKey] = itemId
        if (item.twohand) equipment.value.weapon2 = itemId
        inventory.value.splice(idx, 1)
        save()
        return `✅ ${item.name} надето.`
    }

    function unequipSlot(slotKey: string) {
        const itemId = equipment.value[slotKey]
        if (!itemId) return 'Слот пуст.'
        const item = getEquippedItem(slotKey)
        if (item?.twohand) {
            equipment.value.weapon1 = null
            equipment.value.weapon2 = null
        } else {
            equipment.value[slotKey] = null
        }
        addItem(itemId, 1)
        save()
        return `✅ ${item?.name || itemId} снято.`
    }

    function getEquippedItem(slotKey: string): Item | null {
        const itemId = equipment.value[slotKey]
        if (!itemId) return null
        return inventory.value.find(i => i.id === itemId) || null
    }

    function getItemName(id: string): string {
        const item = inventory.value.find(i => i.id === id)
        return item ? item.name : id
    }

    function save() {
        localStorage.setItem('grani_inventory', JSON.stringify(inventory.value))
        localStorage.setItem('grani_equipment', JSON.stringify(equipment.value))
    }

    function load() {
        const saved = localStorage.getItem('grani_inventory')
        if (saved) inventory.value = JSON.parse(saved)
        const savedEq = localStorage.getItem('grani_equipment')
        if (savedEq) equipment.value = JSON.parse(savedEq)
    }

    return { inventory, equipment, addItem, equipItem, unequipSlot, getEquippedItem, getItemName, load }
})