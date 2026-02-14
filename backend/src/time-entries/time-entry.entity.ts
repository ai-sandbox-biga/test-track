export interface TimeEntry {
  id: string;
  title: string;
  date: string; // ISO date string YYYY-MM-DD
  startHour: number; // 0-23
  startMinute: number; // 0 or 30 (half-hour slots)
  endHour: number;
  endMinute: number;
  color: string;
  createdAt: string;
}
