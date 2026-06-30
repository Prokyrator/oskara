<template>
  <div>
    <div class="shop-tabs">
      <button v-for="t in tabs" :key="t.id" @click="activeTab = t.id" :class="['shop-tab', { 'shop-tab-active': activeTab === t.id }]">{{ t.name }}</button>
    </div>
    <div v-if="subTabs[activeTab]" class="shop-subtabs">
      <button v-for="s in subTabs[activeTab]" :key="s.id" @click="activeSub = s.id" :class="['shop-subtab', { 'shop-subtab-active': activeSub === s.id }]">{{ s.name }}</button>
    </div>
    <div class="shop-items">
      <div v-for="item in filteredItems" :key="item.id" class="shop-item">
        <div class="shop-item-info">
          <span class="shop-item-name">{{ item.name }}</span>
          <span class="shop-item-desc">{{ item.description }}</span>
          <span :style="{color: item.level > player.level ? '#cc2233' : '#5a4a3a'}">Ур. {{ item.level }}</span>
        </div>
        <span class="shop-item-price">🪙 {{ item.price }}</span>
        <button class="search-btn" @click="buy(item)" :disabled="item.level > player.level || player.gold < item.price">Купить</button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { usePlayerStore } from '../stores/player'
import { useInventoryStore } from '../stores/inventoryStore'

const player = usePlayerStore()
const inv = useInventoryStore()
const items = ref<any[]>([])
const activeTab = ref('weapon')
const activeSub = ref('dagger')

const tabs = [
    { id: 'weapon', name: 'Оружие' },
    { id: 'armor', name: 'Доспехи' },
    { id: 'jewelry', name: 'Бижутерия' }
]
const subTabs: Record<string, { id: string; name: string }[]> = {
    weapon: [
        { id: 'dagger', name: 'Кинжалы' }, { id: 'sword_1h', name: 'Мечи 1H' }, { id: 'axe_1h', name: 'Топоры 1H' },
        { id: 'sword_2h', name: 'Мечи 2H' }, { id: 'axe_2h', name: 'Топоры 2H' }, { id: 'shield', name: 'Щиты' }
    ],
    armor: [
        { id: 'helmet', name: 'Шлемы' }, { id: 'armor', name: 'Броня' }, { id: 'gloves', name: 'Перчатки' },
        { id: 'pants', name: 'Штаны' }, { id: 'boots', name: 'Сапоги' }, { id: 'belt', name: 'Пояса' }
    ],
    jewelry: [{ id: 'ring', name: 'Кольца' }, { id: 'amulet', name: 'Амулеты' }]
}

const filteredItems = computed(() => items.value.filter((i: any) => i.subtype === activeSub.value))

function buy(item: any) {
    player.gold -= item.price
    inv.addItem(item.id)
    player.saveToStorage()
}

onMounted(async () => {
    const resp = await fetch('/data/items.json')
    items.value = await resp.json()
})
</script>