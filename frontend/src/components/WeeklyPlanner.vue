<script setup lang="ts">
import { ref, computed, onMounted } from 'vue';
import type { TimeEntry, CreateTimeEntryDto } from '@/types/TimeEntry';
import { fetchEntries, createEntry, deleteEntry } from '@/api/timeEntries';
import TimeEntryModal from './TimeEntryModal.vue';

const HOURS = Array.from({ length: 24 }, (_, i) => i);
const SLOT_HEIGHT = 28;
const DAYS = ['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'];

const entries = ref<TimeEntry[]>([]);
const currentWeekStart = ref(getMonday(new Date()));
const showModal = ref(false);
const pendingEntry = ref<{ date: string; startHour: number; startMinute: number; endHour: number; endMinute: number } | null>(null);

// Drag state
const isDragging = ref(false);
const dragDayIndex = ref(-1);
const dragStartSlot = ref(-1);
const dragEndSlot = ref(-1);

function getMonday(d: Date): Date {
  const date = new Date(d);
  const day = date.getDay();
  const diff = date.getDate() - day + (day === 0 ? -6 : 1);
  date.setDate(diff);
  date.setHours(0, 0, 0, 0);
  return date;
}

function formatDate(date: Date): string {
  return date.toISOString().split('T')[0];
}

function getDayDate(dayIndex: number): Date {
  const d = new Date(currentWeekStart.value);
  d.setDate(d.getDate() + dayIndex);
  return d;
}

const weekDates = computed(() =>
  DAYS.map((_, i) => getDayDate(i)),
);

const weekLabel = computed(() => {
  const start = weekDates.value[0];
  const end = weekDates.value[6];
  const opts: Intl.DateTimeFormatOptions = { day: 'numeric', month: 'short' };
  return `${start.toLocaleDateString('de-DE', opts)} – ${end.toLocaleDateString('de-DE', opts)} ${end.getFullYear()}`;
});

function prevWeek() {
  const d = new Date(currentWeekStart.value);
  d.setDate(d.getDate() - 7);
  currentWeekStart.value = d;
  loadEntries();
}

function nextWeek() {
  const d = new Date(currentWeekStart.value);
  d.setDate(d.getDate() + 7);
  currentWeekStart.value = d;
  loadEntries();
}

function goToday() {
  currentWeekStart.value = getMonday(new Date());
  loadEntries();
}

// Slot helpers: each slot = 30 min, slot 0 = 00:00, slot 1 = 00:30, ...
function slotToTime(slot: number) {
  return { hour: Math.floor(slot / 2), minute: (slot % 2) * 30 };
}

function formatTime(hour: number, minute: number): string {
  return `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`;
}

// Drag handlers
function onMouseDown(dayIndex: number, slot: number) {
  isDragging.value = true;
  dragDayIndex.value = dayIndex;
  dragStartSlot.value = slot;
  dragEndSlot.value = slot;
}

function onMouseMove(dayIndex: number, slot: number) {
  if (!isDragging.value || dayIndex !== dragDayIndex.value) return;
  dragEndSlot.value = slot;
}

function onMouseUp() {
  if (!isDragging.value) return;
  isDragging.value = false;

  const minSlot = Math.min(dragStartSlot.value, dragEndSlot.value);
  const maxSlot = Math.max(dragStartSlot.value, dragEndSlot.value);
  const start = slotToTime(minSlot);
  const end = slotToTime(maxSlot + 1);

  pendingEntry.value = {
    date: formatDate(getDayDate(dragDayIndex.value)),
    startHour: start.hour,
    startMinute: start.minute,
    endHour: end.hour,
    endMinute: end.minute,
  };
  showModal.value = true;
}

function isSlotInDrag(dayIndex: number, slot: number): boolean {
  if (!isDragging.value || dayIndex !== dragDayIndex.value) return false;
  const minSlot = Math.min(dragStartSlot.value, dragEndSlot.value);
  const maxSlot = Math.max(dragStartSlot.value, dragEndSlot.value);
  return slot >= minSlot && slot <= maxSlot;
}

// Entry positioning
function entryStyle(entry: TimeEntry) {
  const startSlot = entry.startHour * 2 + entry.startMinute / 30;
  const endSlot = entry.endHour * 2 + entry.endMinute / 30;
  const top = startSlot * SLOT_HEIGHT;
  const height = (endSlot - startSlot) * SLOT_HEIGHT;
  return {
    top: `${top}px`,
    height: `${height}px`,
    background: entry.color,
  };
}

function entriesForDay(dayIndex: number): TimeEntry[] {
  const dateStr = formatDate(getDayDate(dayIndex));
  return entries.value.filter((e) => e.date === dateStr);
}

// API
async function loadEntries() {
  try {
    entries.value = await fetchEntries(formatDate(currentWeekStart.value));
  } catch {
    // Backend might not be running, keep local state
  }
}

async function onSaveEntry(title: string, color: string) {
  if (!pendingEntry.value) return;
  const dto: CreateTimeEntryDto = {
    ...pendingEntry.value,
    title,
    color,
  };
  try {
    const created = await createEntry(dto);
    entries.value.push(created);
  } catch {
    // Offline fallback: add locally
    entries.value.push({
      id: crypto.randomUUID(),
      ...dto,
      color: color || '#4f46e5',
      createdAt: new Date().toISOString(),
    });
  }
  showModal.value = false;
  pendingEntry.value = null;
}

async function onDeleteEntry(id: string) {
  try {
    await deleteEntry(id);
  } catch {
    // Continue with local delete
  }
  entries.value = entries.value.filter((e) => e.id !== id);
}

function onCancelModal() {
  showModal.value = false;
  pendingEntry.value = null;
}

onMounted(loadEntries);
</script>

<template>
  <div class="planner">
    <!-- Week navigation -->
    <div class="week-nav">
      <button class="nav-btn" @click="prevWeek">&larr;</button>
      <button class="nav-btn today-btn" @click="goToday">Heute</button>
      <button class="nav-btn" @click="nextWeek">&rarr;</button>
      <span class="week-label">{{ weekLabel }}</span>
    </div>

    <!-- Grid -->
    <div class="grid-wrapper" @mouseup="onMouseUp" @mouseleave="onMouseUp">
      <!-- Time column -->
      <div class="time-col">
        <div class="day-header-spacer"></div>
        <div class="time-slots">
          <div v-for="h in HOURS" :key="h" class="time-label" :style="{ height: SLOT_HEIGHT * 2 + 'px' }">
            {{ formatTime(h, 0) }}
          </div>
        </div>
      </div>

      <!-- Day columns -->
      <div
        v-for="(day, dayIndex) in DAYS"
        :key="day"
        class="day-col"
      >
        <div class="day-header" :class="{ today: formatDate(getDayDate(dayIndex)) === formatDate(new Date()) }">
          <span class="day-name">{{ day }}</span>
          <span class="day-date">{{ getDayDate(dayIndex).getDate() }}</span>
        </div>
        <div class="day-slots">
          <!-- Slots -->
          <div
            v-for="slot in 48"
            :key="slot - 1"
            class="slot"
            :class="{
              'half-hour': (slot - 1) % 2 === 1,
              'drag-active': isSlotInDrag(dayIndex, slot - 1),
            }"
            :style="{ height: SLOT_HEIGHT + 'px' }"
            @mousedown.prevent="onMouseDown(dayIndex, slot - 1)"
            @mousemove="onMouseMove(dayIndex, slot - 1)"
          ></div>

          <!-- Entries overlay -->
          <div
            v-for="entry in entriesForDay(dayIndex)"
            :key="entry.id"
            class="entry"
            :style="entryStyle(entry)"
            @click.stop
          >
            <div class="entry-content">
              <span class="entry-title">{{ entry.title }}</span>
              <span class="entry-time">
                {{ formatTime(entry.startHour, entry.startMinute) }}–{{ formatTime(entry.endHour, entry.endMinute) }}
              </span>
            </div>
            <button class="entry-delete" @click="onDeleteEntry(entry.id)">&times;</button>
          </div>
        </div>
      </div>
    </div>

    <!-- Modal -->
    <TimeEntryModal
      v-if="showModal && pendingEntry"
      :date="pendingEntry.date"
      :start-time="formatTime(pendingEntry.startHour, pendingEntry.startMinute)"
      :end-time="formatTime(pendingEntry.endHour, pendingEntry.endMinute)"
      @save="onSaveEntry"
      @cancel="onCancelModal"
    />
  </div>
</template>

<style scoped>
.planner {
  background: white;
  border-radius: 8px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
  overflow: hidden;
}

.week-nav {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 12px 16px;
  border-bottom: 1px solid #e5e7eb;
}

.nav-btn {
  padding: 6px 12px;
  border: 1px solid #d1d5db;
  background: white;
  border-radius: 6px;
  cursor: pointer;
  font-size: 14px;
}

.nav-btn:hover {
  background: #f3f4f6;
}

.today-btn {
  font-weight: 600;
}

.week-label {
  margin-left: 12px;
  font-size: 16px;
  font-weight: 600;
}

.grid-wrapper {
  display: flex;
  overflow-y: auto;
  max-height: calc(100vh - 160px);
  user-select: none;
}

.time-col {
  flex-shrink: 0;
  width: 60px;
  border-right: 1px solid #e5e7eb;
}

.day-header-spacer {
  height: 48px;
  border-bottom: 1px solid #e5e7eb;
}

.time-slots {
  position: relative;
}

.time-label {
  display: flex;
  align-items: flex-start;
  justify-content: flex-end;
  padding-right: 8px;
  font-size: 11px;
  color: #6b7280;
  transform: translateY(-7px);
}

.day-col {
  flex: 1;
  min-width: 100px;
  border-right: 1px solid #f3f4f6;
}

.day-col:last-child {
  border-right: none;
}

.day-header {
  height: 48px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  border-bottom: 1px solid #e5e7eb;
  font-size: 13px;
}

.day-header.today {
  background: #eef2ff;
}

.day-header.today .day-date {
  background: #4f46e5;
  color: white;
  border-radius: 50%;
  width: 24px;
  height: 24px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.day-name {
  font-weight: 600;
  color: #6b7280;
  font-size: 11px;
  text-transform: uppercase;
}

.day-date {
  font-weight: 600;
  font-size: 14px;
}

.day-slots {
  position: relative;
}

.slot {
  border-bottom: 1px solid #f3f4f6;
  cursor: crosshair;
  transition: background 0.05s;
}

.slot.half-hour {
  border-bottom: 1px solid #e5e7eb;
}

.slot:hover {
  background: #f9fafb;
}

.slot.drag-active {
  background: #c7d2fe;
}

.entry {
  position: absolute;
  left: 2px;
  right: 2px;
  border-radius: 4px;
  padding: 4px 6px;
  color: white;
  font-size: 12px;
  overflow: hidden;
  cursor: default;
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  z-index: 1;
}

.entry-content {
  display: flex;
  flex-direction: column;
  gap: 1px;
  overflow: hidden;
  min-width: 0;
}

.entry-title {
  font-weight: 600;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.entry-time {
  font-size: 10px;
  opacity: 0.85;
}

.entry-delete {
  background: none;
  border: none;
  color: white;
  cursor: pointer;
  font-size: 16px;
  line-height: 1;
  opacity: 0;
  padding: 0 2px;
  flex-shrink: 0;
}

.entry:hover .entry-delete {
  opacity: 0.8;
}

.entry-delete:hover {
  opacity: 1 !important;
}
</style>
