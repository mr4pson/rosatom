import { ValueTransformer } from 'typeorm';

export class NumericTransformer implements ValueTransformer {
  to(value: number | null | undefined): number | null {
    if (value === null || value === undefined) {
      return null;
    }
    return value;
  }

  from(value: string | null): number {
    if (value === null || value === undefined) {
      return 0;
    }
    return parseFloat(value);
  }
}
