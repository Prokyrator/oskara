<template>
  <div style="position:relative;">
    <canvas ref="canvasRef" width="600" height="600" 
      style="display:block;margin:0 auto;border:3px solid #5a3a2a;border-radius:4px;cursor:grab;"
      @mousedown="startDrag" @wheel="onWheel"
    ></canvas>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, watch } from 'vue'
import { useMapStore } from '../stores/mapStore'
import { usePlayerStore } from '../stores/player'
import { useMonsterStore } from '../stores/monsterStore'

const mapStore = useMapStore()
const player = usePlayerStore()
const monsterStore = useMonsterStore()

const TILE_SIZE = 32
const VIEW_WIDTH = 600
const VIEW_HEIGHT = 600
const canvasRef = ref<HTMLCanvasElement | null>(null)
let ctx: CanvasRenderingContext2D | null = null
let cameraX = 0, cameraY = 0, zoomLevel = 1

function getTileColor(type: string): string {
    const colors: Record<string, string> = {
        grass: '#2a4a1a', water: '#1a3a6a', forest: '#1a3a0a', mountain: '#4a4a4a', road: '#5a4a2a'
    }
    return colors[type] || '#1a2518'
}

function draw() {
    if (!ctx) return
    ctx.fillStyle = '#0a0806'
    ctx.fillRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT)
    ctx.save()
    ctx.scale(zoomLevel, zoomLevel)
    ctx.translate(-cameraX, -cameraY)

    const startCol = Math.floor(cameraX / TILE_SIZE)
    const startRow = Math.floor(cameraY / TILE_SIZE)
    const endCol = startCol + Math.ceil(VIEW_WIDTH / (TILE_SIZE * zoomLevel)) + 1
    const endRow = startRow + Math.ceil(VIEW_HEIGHT / (TILE_SIZE * zoomLevel)) + 1

    for (let row = startRow; row < endRow; row++) {
        for (let col = startCol; col < endCol; col++) {
            if (col < 0 || col >= 50 || row < 0 || row >= 50) continue
            const tile = mapStore.gameMap[row][col]
            const x = col * TILE_SIZE, y = row * TILE_SIZE
            ctx.fillStyle = getTileColor(tile.type)
            ctx.fillRect(x, y, TILE_SIZE, TILE_SIZE)

            if (tile.object === 'tree') {
                ctx.fillStyle = '#0a3a0a'; ctx.fillRect(x + 6, y + 6, TILE_SIZE - 12, TILE_SIZE - 12)
            } else if (tile.object === 'mushroom') {
                ctx.fillStyle = '#aa4444'; ctx.beginPath()
                ctx.arc(x + TILE_SIZE / 2, y + TILE_SIZE / 2, TILE_SIZE / 3, 0, Math.PI * 2); ctx.fill()
            } else if (tile.object === 'chest') {
                ctx.fillStyle = '#aa8800'; ctx.fillRect(x + 3, y + 6, TILE_SIZE - 6, TILE_SIZE - 10)
            }

            ctx.strokeStyle = 'rgba(0,0,0,0.15)'; ctx.lineWidth = 0.5
            ctx.strokeRect(x, y, TILE_SIZE, TILE_SIZE)
        }
    }

    const px = player.col * TILE_SIZE + TILE_SIZE / 2
    const py = player.row * TILE_SIZE + TILE_SIZE / 2
    ctx.beginPath()
    ctx.arc(px, py, TILE_SIZE / 2 - 4, 0, Math.PI * 2)
    ctx.fillStyle = '#cc8844'; ctx.fill()
    ctx.strokeStyle = '#ffaa55'; ctx.lineWidth = 2; ctx.stroke()
    ctx.restore()
}

function centerOnPlayer() {
    cameraX = player.col * TILE_SIZE - VIEW_WIDTH / (2 * zoomLevel) + TILE_SIZE / 2
    cameraY = player.row * TILE_SIZE - VIEW_HEIGHT / (2 * zoomLevel) + TILE_SIZE / 2
    draw()
}

let dragging = false, dragStartX = 0, dragStartY = 0, camStartX = 0, camStartY = 0
function startDrag(e: MouseEvent) { dragging = true; dragStartX = e.clientX; dragStartY = e.clientY; camStartX = cameraX; camStartY = cameraY }
window.addEventListener('mousemove', (e) => {
    if (!dragging) return
    cameraX = camStartX + (dragStartX - e.clientX) / zoomLevel
    cameraY = camStartY + (dragStartY - e.clientY) / zoomLevel
    draw()
})
window.addEventListener('mouseup', () => { dragging = false })

function onWheel(e: WheelEvent) {
    e.preventDefault()
    const rect = (e.currentTarget as HTMLElement).getBoundingClientRect()
    const mx = e.clientX - rect.left, my = e.clientY - rect.top
    const worldX = mx / zoomLevel + cameraX, worldY = my / zoomLevel + cameraY
    zoomLevel = e.deltaY < 0 ? Math.min(zoomLevel * 1.1, 3) : Math.max(zoomLevel / 1.1, 0.5)
    cameraX = worldX - mx / zoomLevel; cameraY = worldY - my / zoomLevel
    draw()
}

function movePlayer(dCol: number, dRow: number) {
    const nc = player.col + dCol, nr = player.row + dRow
    if (!mapStore.isWalkableTile(nc, nr)) return
    player.col = nc; player.row = nr
    player.saveToStorage()
    monsterStore.refreshNearby(player.col, player.row)
    centerOnPlayer()
}

window.addEventListener('keydown', (e) => {
    if (e.target instanceof HTMLInputElement || e.target instanceof HTMLSelectElement) return
    switch (e.key) {
        case 'ArrowUp': case 'w': case 'W': e.preventDefault(); movePlayer(0, -1); break
        case 'ArrowDown': case 's': case 'S': e.preventDefault(); movePlayer(0, 1); break
        case 'ArrowLeft': case 'a': case 'A': e.preventDefault(); movePlayer(-1, 0); break
        case 'ArrowRight': case 'd': case 'D': e.preventDefault(); movePlayer(1, 0); break
    }
})

defineExpose({ centerOnPlayer })


onMounted(() => {
    if (canvasRef.value) {
        ctx = canvasRef.value.getContext('2d')
    }
    watch(() => [player.col, player.row], () => {
        centerOnPlayer()
    }, { immediate: true })
})
</script>