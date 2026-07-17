import { ValueTransformer } from 'typeorm';

export class DateOnlyTransformer implements ValueTransformer {
  to(value: string | null | undefined): string | null {
    return value ?? null;
  }

  from(value: string | Date | null): string | null {
    if (value === null || value === undefined) {
      return null;
    }
    if (value instanceof Date) {
      const y = value.getFullYear();
      const m = `${value.getMonth() + 1}`.padStart(2, '0');
      const d = `${value.getDate()}`.padStart(2, '0');
      return `${y}-${m}-${d}`;
    }

    return String(value).slice(0, 10);
  }
}
