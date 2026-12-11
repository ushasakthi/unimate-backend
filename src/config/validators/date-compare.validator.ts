import { registerDecorator, ValidationArguments, ValidationOptions } from 'class-validator';

// Time in ms, or null if the value isn't a valid Date
function toTime(value: unknown): number | null {
  return value instanceof Date && !isNaN(value.getTime()) ? value.getTime() : null;
}

function getField(args: ValidationArguments, field: string): unknown {
  return (args.object as Record<string, unknown>)[field];
}

/** This date must be later than another date field, e.g. deadline > startDate */
export function IsAfterField(otherField: string, options?: ValidationOptions) {
  return (object: object, propertyName: string) => {
    registerDecorator({
      name: 'isAfterField',
      target: object.constructor,
      propertyName,
      options: { message: `${propertyName} must be after ${otherField}`, ...options },
      validator: {
        validate(value: unknown, args: ValidationArguments) {
          const current = toTime(value);
          const other = toTime(getField(args, otherField));
          if (current === null || other === null) return true; // @IsDate reports missing/invalid dates
          return current > other;
        },
      },
    });
  };
}

/** This date must be between two other date fields (inclusive), e.g. startDate <= targetFinishDate <= deadline */
export function IsBetweenFields(startField: string, endField: string, options?: ValidationOptions) {
  return (object: object, propertyName: string) => {
    registerDecorator({
      name: 'isBetweenFields',
      target: object.constructor,
      propertyName,
      options: { message: `${propertyName} must be between ${startField} and ${endField}`, ...options },
      validator: {
        validate(value: unknown, args: ValidationArguments) {
          const current = toTime(value);
          if (current === null) return true;
          const start = toTime(getField(args, startField));
          const end = toTime(getField(args, endField));
          if (start !== null && current < start) return false;
          if (end !== null && current > end) return false;
          return true;
        },
      },
    });
  };
}