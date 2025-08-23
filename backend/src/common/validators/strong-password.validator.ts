import {
  registerDecorator,
  ValidationOptions,
  ValidatorConstraint,
  ValidatorConstraintInterface,
  ValidationArguments,
} from 'class-validator';

@ValidatorConstraint({ async: false })
export class IsStrongPasswordConstraint implements ValidatorConstraintInterface {
  validate(password: string, args: ValidationArguments) {
    if (!password || typeof password !== 'string') {
      return false;
    }

    // Минимум 8 символов
    if (password.length < 8) {
      return false;
    }

    // Содержит заглавную букву
    if (!/[A-Z]/.test(password)) {
      return false;
    }

    // Содержит строчную букву
    if (!/[a-z]/.test(password)) {
      return false;
    }

    // Содержит цифру
    if (!/[0-9]/.test(password)) {
      return false;
    }

    // Содержит специальный символ
    if (!/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password)) {
      return false;
    }

    return true;
  }

  defaultMessage(args: ValidationArguments) {
    return 'Пароль должен содержать минимум 8 символов, включая заглавную букву, строчную букву, цифру и специальный символ (!@#$%^&*)';
  }
}

export function IsStrongPassword(validationOptions?: ValidationOptions) {
  return function (object: Object, propertyName: string) {
    registerDecorator({
      target: object.constructor,
      propertyName: propertyName,
      options: validationOptions,
      constraints: [],
      validator: IsStrongPasswordConstraint,
    });
  };
}

