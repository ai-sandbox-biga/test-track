export interface TimeEntry {
  id: string;
  title: string;
  date: string;
  startHour: number;
  startMinute: number;
  endHour: number;
  endMinute: number;
  color: string;
  createdAt: string;
}

export interface CreateTimeEntryDto {
  title: string;
  date: string;
  startHour: number;
  startMinute: number;
  endHour: number;
  endMinute: number;
  color?: string;
}
