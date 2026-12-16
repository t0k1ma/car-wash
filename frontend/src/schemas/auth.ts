import { z } from 'zod'

export const loginSchema = z.object({
  email: z.string().trim().min(1, 'Введите email').email('Некорректный формат email'),
  password: z.string().min(1, 'Введите пароль'),
})

export type LoginFormValues = z.infer<typeof loginSchema>

export const registerSchema = z
  .object({
    name: z.string().trim().min(2, 'Имя должно содержать минимум 2 символа').max(150),
    email: z.string().trim().min(1, 'Введите email').email('Некорректный формат email'),
    phone: z
      .string()
      .trim()
      .max(20, 'Слишком длинный номер телефона')
      .optional()
      .or(z.literal('')),
    password: z.string().min(8, 'Пароль должен содержать минимум 8 символов'),
    password_confirm: z.string().min(1, 'Подтвердите пароль'),
  })
  .refine((data) => data.password === data.password_confirm, {
    message: 'Пароли не совпадают',
    path: ['password_confirm'],
  })

export type RegisterFormValues = z.infer<typeof registerSchema>

export const profileSchema = z.object({
  name: z.string().trim().min(2, 'Имя должно содержать минимум 2 символа').max(150),
  phone: z.string().trim().max(20, 'Слишком длинный номер телефона').optional().or(z.literal('')),
})

export type ProfileFormValues = z.infer<typeof profileSchema>
