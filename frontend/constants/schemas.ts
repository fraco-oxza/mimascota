import { z } from 'zod';
import { PET_TYPES_KEYS } from '@/constants/types';

export const FirstStepPetRegisterSchema = z.object({
  name: z
    .string()
    .trim()
    .min(3, { message: 'El nombre debe tener al menos 3 caracteres' })
    .max(15, { message: 'El nombre no puede tener más de 15 caracteres' }),
  type: z.enum(PET_TYPES_KEYS, { message: 'Selecciona un tipo' }),
  breed: z
    .string()
    .trim()
    .min(4, { message: 'La raza debe tener al menos 4 caracteres' })
    .max(20, { message: 'La raza no puede tener más de 20 caracteres' })
    .optional()
    .or(z.literal('')),
});

export const SecondStepPetRegisterSchema = z.object({
  microchip: z.string().trim().optional().or(z.literal('')),
  weight: z.coerce
    .number()
    .min(0.5, { message: 'El peso debe ser más de 0.5 kg' }),
  birthdate: z.coerce
    .date({ message: 'Selecciona una fecha válida' })
    .optional(),
});

export const LoginSchema = z.object({
  email: z.string().trim().email({ message: 'Ingresa un correo válido' }),
  password: z.string().trim().min(1, { message: 'Ingresa una contraseña válida' }),
});

export const RegisterSchema = z
  .object({
    email: z
      .string()
      .trim()
      .email({ message: 'Ingresa un correo válido' }),

    name: z
      .string()
      .trim()
      .min(3, { message: 'El nombre debe tener al menos 3 caracteres' }),

    password: z
      .string()
      .trim()
      .min(8, { message: 'La contraseña debe tener al menos 8 caracteres' }),

    confirmPassword: z
      .string()
      .trim(),
  })
  .superRefine((data, ctx) => {
    const { password, confirmPassword } = data;

    if (!/[A-Z]/.test(password)) {
      ctx.addIssue({
        path: ['password'],
        code: z.ZodIssueCode.custom,
        message: 'La contraseña debe tener al menos una letra mayúscula',
      });
    }

    if (!/[0-9]/.test(password)) {
      ctx.addIssue({
        path: ['password'],
        code: z.ZodIssueCode.custom,
        message: 'La contraseña debe tener al menos un número',
      });
    }

    if (!/[!@#$%^&*(),.?":{}|<>_\-+=\\[\];'/`~]/.test(password)) {
      ctx.addIssue({
        path: ['password'],
        code: z.ZodIssueCode.custom,
        message: 'La contraseña debe tener al menos un símbolo',
      });
    }

    if (password !== confirmPassword) {
      ctx.addIssue({
        path: ['confirmPassword'],
        code: z.ZodIssueCode.custom,
        message: 'Las contraseñas no coinciden',
      });
    }
  });