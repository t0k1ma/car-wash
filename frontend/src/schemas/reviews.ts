import { z } from 'zod'

export const reviewSchema = z.object({
  rating: z
    .number()
    .int()
    .min(1, 'Выберите оценку от 1 до 5 звёзд')
    .max(5, 'Максимальная оценка — 5 звёзд'),
  text: z
    .string()
    .trim()
    .min(10, 'Отзыв должен содержать минимум 10 символов')
    .max(1000, 'Отзыв не должен превышать 1000 символов'),
})

export type ReviewFormValues = z.infer<typeof reviewSchema>
