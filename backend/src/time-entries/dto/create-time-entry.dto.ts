export class CreateTimeEntryDto {
  title!: string;
  date!: string;
  startHour!: number;
  startMinute!: number;
  endHour!: number;
  endMinute!: number;
  color?: string;
}
