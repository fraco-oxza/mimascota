import { z } from 'zod';
import { PET_TYPES_KEYS, THREAD_TYPES_KEYS } from '@/constants/types';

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
  microchip: z
    .string()
    .trim()
    .min(5, { message: 'El microchip debe tener al menos 5 caracteres' }),
  weight: z.coerce
    .number()
    .min(0.5, { message: 'El peso debe ser más de 0.5 kg' }),
  birthdate: z.coerce
    .date({ message: 'Selecciona una fecha válida' })
    .optional(),
});

export const LoginSchema = z.object({
  email: z.string().trim().email({ message: 'Ingresa un correo válido' }),
  password: z
    .string()
    .trim()
    .min(1, { message: 'Ingresa una contraseña válida' }),
});

const baseEmailSchema = z
  .string()
  .trim()
  .email({ message: 'Ingresa un correo válido' });

const baseNameSchema = z
  .string()
  .trim()
  .min(3, { message: 'El nombre debe tener al menos 3 caracteres' });

const basePasswordSchema = z
  .string()
  .trim()
  .min(8, { message: 'La contraseña debe tener al menos 8 caracteres' });

const confirmPasswordSchema = z.string().trim();

const passwordValidations = (
  password: string,
  ctx: z.RefinementCtx,
  path: ['password'] | ['newPassword'] = ['password'],
) => {
  if (!/[A-Z]/.test(password)) {
    ctx.addIssue({
      path,
      code: z.ZodIssueCode.custom,
      message: 'La contraseña debe tener al menos una letra mayúscula',
    });
  }

  if (!/[0-9]/.test(password)) {
    ctx.addIssue({
      path,
      code: z.ZodIssueCode.custom,
      message: 'La contraseña debe tener al menos un número',
    });
  }

  if (!/[!@#$%^&*(),.?":{}|<>_\-+=\\[\];'/`~]/.test(password)) {
    ctx.addIssue({
      path,
      code: z.ZodIssueCode.custom,
      message: 'La contraseña debe tener al menos un símbolo',
    });
  }
};

const confirmPasswordValidation = (
  password: string,
  confirmPassword: string,
  ctx: z.RefinementCtx,
  confirmPath: ['confirmPassword'] | ['confirmNewPassword'] = [
    'confirmPassword',
  ],
) => {
  if (password !== confirmPassword) {
    ctx.addIssue({
      path: confirmPath,
      code: z.ZodIssueCode.custom,
      message: 'Las contraseñas no coinciden',
    });
  }
};

export const RegisterSchema = z
  .object({
    email: baseEmailSchema,
    name: baseNameSchema,
    password: basePasswordSchema,
    confirmPassword: confirmPasswordSchema,
  })
  .superRefine((data, ctx) => {
    const { password, confirmPassword } = data;

    passwordValidations(password, ctx);
    confirmPasswordValidation(password, confirmPassword, ctx);
  });

export const UpdateProfileSchema = z.object({
  email: baseEmailSchema,
  name: baseNameSchema,
});

export const ChangePasswordSchema = z
  .object({
    newPassword: basePasswordSchema,
    confirmPassword: confirmPasswordSchema,
  })
  .superRefine((data, ctx) => {
    const { newPassword, confirmPassword } = data;

    passwordValidations(newPassword, ctx, ['newPassword']);
    confirmPasswordValidation(newPassword, confirmPassword, ctx, [
      'confirmPassword',
    ]);
  });

export const CreateNewThreadSchema = z.object({
  threadType: z.enum(THREAD_TYPES_KEYS, { message: 'Selecciona un tipo' }),
  threadTitle: z
    .string()
    .trim()
    .min(4, { message: 'El título debe tener al menos 4 caracteres' })
    .max(25, { message: 'El título no puede tener más de 25 caracteres' }),
  threadDescription: z
    .string()
    .trim()
    .min(4, { message: 'La descripción debe tener al menos 4 caracteres' })
    .max(150, {
      message: 'La descripción no puede tener más de 150 caracteres',
    }),
});
