<template>
  <div class="game-wrapper">
    <header class="game-header">
      <div>
        <span class="player-name">{{ player.name }}</span>
        <span class="level-badge">[{{ player.level }}]</span>
      </div>
      <div class="header-bars">
        <div class="bar-wrapper"><span class="bar-label">HP</span><div class="bar-track"><div class="bar-fill hp-bar" :style="{width: (player.hp/player.maxHp*100)+'%'}"></div></div><span class="bar-values">{{ player.hp }}/{{ player.maxHp }}</span></div>
        <div class="bar-wrapper"><span class="bar-label">EXP</span><div class="bar-track"><div class="bar-fill exp-bar" :style="{width: (player.exp/player.maxExp*100)+'%'}"></div></div><span class="bar-values">{{ player.exp }}/{{ player.maxExp }}</span></div>
      </div>
      <div class="header-resources">
        <span class="resource">🪙 {{ player.gold }}</span>
        <span class="resource">✨ {{ player.crystals }}</span>
        <span class="resource">⚖️ {{ player.weight }}/{{ player.maxWeight }}</span>
      </div>
    </header>

    <div class="main-layout">
      <aside class="left-panel">
        <div class="panel-section">
          <label class="section-label">Поиск локации</label>
          <select class="styled-select" v-model="selectedZone">
            <option v-for="z in mapStore.ZONES" :key="z.id" :value="z.id">{{ z.name }}</option>
          </select>
        </div>
        <button class="search-btn" @click="goToZone">🚶 В путь</button>
        <button class="search-btn" @click="centerOnPlayer">📍 Где я?</button>
        <button class="search-btn" @click="enterTown" v-if="isInTown">🚪 Войти</button>
      </aside>

      <main class="center-area">
        <div class="coord-display">📍 {{ player.col }}:{{ player.row }}</div>
        <GameMap ref="gameMapRef" />
      </main>

      <aside class="right-panel">
        <div class="panel-title">👾 Существа</div>
        <div v-if="monsterStore.nearbyMonsters.length === 0" style="color:#8a7a6a;">Никого нет</div>
        <div v-for="m in monsterStore.nearbyMonsters" :key="m.instanceId" class="creature-item">
          <span>{{ m.isBoss ? '☠️ ' : m.isElite ? '⭐ ' : '' }}{{ m.name }}</span>
          <span class="creature-level">[{{ m.level }}]</span>
          <button class="fight-btn" @click="startFight(m)">⚔️ Бой</button>
        </div>
      </aside>
    </div>

    <button class="float-btn" style="bottom:200px;" @click="showProfessions = !showProfessions">🔨</button>
    <ModalWindow :show="showProfessions" title="Профессии" @close="showProfessions = false">
      <ProfessionPanel />
    </ModalWindow>

    <button class="float-btn" style="bottom:140px;" @click="showInventory = !showInventory">🎒</button>
    <ModalWindow :show="showInventory" title="Инвентарь" @close="showInventory = false">
      <InventoryPanel />
    </ModalWindow>

    <button class="float-btn" style="bottom:80px;" @click="showCharacter = !showCharacter">👤</button>
    <ModalWindow :show="showCharacter" title="Персонаж" @close="showCharacter = false">
      <CharacterPanel />
    </ModalWindow>

    <ModalWindow :show="showTown" :title="townName" @close="showTown = false">
      <TownPanel :zone="townName" @close="showTown = false" />
    </ModalWindow>

    <CombatModal />
    <ChroniclePanel />
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { usePlayerStore } from './stores/player'
import { useMapStore } from './stores/mapStore'
import { useMonsterStore } from './stores/monsterStore'
import { useInventoryStore } from './stores/inventoryStore'
import { useCombatStore } from './stores/combatStore'
import { useChronicleStore } from './stores/chronicleStore'
import GameMap from './components/GameMap.vue'
import ModalWindow from './components/ModalWindow.vue'
import InventoryPanel from './components/InventoryPanel.vue'
import CharacterPanel from './components/CharacterPanel.vue'
import TownPanel from './components/TownPanel.vue'
import CombatModal from './components/CombatModal.vue'
import ChroniclePanel from './components/ChroniclePanel.vue'
import ProfessionPanel from './components/ProfessionPanel.vue'

const player = usePlayerStore()
const mapStore = useMapStore()
const monsterStore = useMonsterStore()
const invStore = useInventoryStore()
const combatStore = useCombatStore()
const chronicleStore = useChronicleStore()

const gameMapRef = ref<any>(null)
const selectedZone = ref('forest')
const showInventory = ref(false)
const showCharacter = ref(false)
const showTown = ref(false)
const showProfessions = ref(false)
const townName = ref('Город')

const isInTown = computed(() => {
    const tile = mapStore.gameMap[player.row]?.[player.col]
    return tile?.zones.includes('city') || tile?.zones.includes('village')
})

function centerOnPlayer() { gameMapRef.value?.centerOnPlayer() }
function goToZone() {
    const zone = mapStore.ZONES.find((z: any) => z.id === selectedZone.value)
    if (zone) { player.col = zone.col; player.row = zone.row; player.saveToStorage(); centerOnPlayer() }
}
function enterTown() {
    const tile = mapStore.gameMap[player.row][player.col]
    townName.value = tile.zones.includes('city') ? 'Город' : 'Деревня'
    showTown.value = true
    chronicleStore.addEvent(`Вошел в ${townName.value}.`)
}
function startFight(m: any) {
    combatStore.startCombat(m)
}

onMounted(() => {
    if (!player.loadFromStorage()) player.createPlayer('Тестер')
    invStore.load()
    monsterStore.initMonsters(mapStore.gameMap)
    monsterStore.refreshNearby(player.col, player.row)
    gameMapRef.value?.centerOnPlayer()
})
</script>