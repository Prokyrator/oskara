<template>
  <div class="chronicle">
    <div class="chronicle-header">
      <button :class="['chronicle-tab', { active: chronicle.activeTab === 'events' }]" @click="chronicle.activeTab = 'events'">📜 События</button>
      <button :class="['chronicle-tab', { active: chronicle.activeTab === 'console' }]" @click="chronicle.activeTab = 'console'">💻 Консоль</button>
      <button :class="['chronicle-tab', { active: chronicle.activeTab === 'fights' }]" @click="chronicle.activeTab = 'fights'">⚔️ Бои</button>
    </div>
    <div class="chronicle-log" ref="logRef">
      <template v-if="chronicle.activeTab === 'events'">
        <div v-for="(l, i) in chronicle.eventsLog" :key="i">{{ l }}</div>
      </template>
      <template v-if="chronicle.activeTab === 'console'">
        <div v-for="(l, i) in chronicle.consoleLog" :key="i">{{ l }}</div>
      </template>
      <template v-if="chronicle.activeTab === 'fights'">
        <div v-if="chronicle.fightLogs.length === 0" style="color:#8a7a6a;">Нет боёв.</div>
        <div v-for="(f, i) in chronicle.fightLogs" :key="i" @click="showFight(i)" style="cursor:pointer;color:#c8b8a8;">
          ⚔️ {{ f.summary }}
        </div>
      </template>
    </div>
    <div v-if="chronicle.activeTab === 'console'" class="chronicle-input-area">
      <span style="color:#ffaa55;">&gt;</span>
      <input v-model="chronicle.consoleInput" @keydown.enter="sendCommand" placeholder="Введи команду..." class="chronicle-input">
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, watch, nextTick } from 'vue'
import { useChronicleStore } from '../stores/chronicleStore'

const chronicle = useChronicleStore()
const logRef = ref<HTMLElement | null>(null)

function sendCommand() {
    if (!chronicle.consoleInput.trim()) return
    chronicle.executeCommand(chronicle.consoleInput.trim())
    chronicle.consoleInput = ''
    nextTick(() => { if (logRef.value) logRef.value.scrollTop = logRef.value.scrollHeight })
}

function showFight(i: number) {
    const f = chronicle.fightLogs[i]
    // откроем позже модальное окно с логом боя
}

chronicle.load()
</script>