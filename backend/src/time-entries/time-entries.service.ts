import { Injectable, NotFoundException } from '@nestjs/common';
import { TimeEntry } from './time-entry.entity';
import { CreateTimeEntryDto } from './dto/create-time-entry.dto';
import { UpdateTimeEntryDto } from './dto/update-time-entry.dto';
import { v4 as uuidv4 } from 'uuid';

@Injectable()
export class TimeEntriesService {
  private entries: TimeEntry[] = [];

  findByWeek(weekStart: string): TimeEntry[] {
    const start = new Date(weekStart);
    const end = new Date(start);
    end.setDate(end.getDate() + 7);

    return this.entries.filter((entry) => {
      const entryDate = new Date(entry.date);
      return entryDate >= start && entryDate < end;
    });
  }

  findOne(id: string): TimeEntry {
    const entry = this.entries.find((e) => e.id === id);
    if (!entry) throw new NotFoundException(`Time entry ${id} not found`);
    return entry;
  }

  create(dto: CreateTimeEntryDto): TimeEntry {
    const entry: TimeEntry = {
      id: uuidv4(),
      title: dto.title,
      date: dto.date,
      startHour: dto.startHour,
      startMinute: dto.startMinute,
      endHour: dto.endHour,
      endMinute: dto.endMinute,
      color: dto.color || '#4f46e5',
      createdAt: new Date().toISOString(),
    };
    this.entries.push(entry);
    return entry;
  }

  update(id: string, dto: UpdateTimeEntryDto): TimeEntry {
    const entry = this.findOne(id);
    Object.assign(entry, dto);
    return entry;
  }

  remove(id: string): void {
    const index = this.entries.findIndex((e) => e.id === id);
    if (index === -1) throw new NotFoundException(`Time entry ${id} not found`);
    this.entries.splice(index, 1);
  }
}
