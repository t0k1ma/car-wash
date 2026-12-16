import { z } from 'zod'

export const inquirySchema = z.object({
  inquiry_type: z.enum(['question', 'complaint', 'booking', 'suggestion']),
  service_slug: z.string().optional().or(z.literal('')),
  subject: z
    .string()
    .trim()
    .min(3, 'Тема должна содержать минимум 3 символа')
    .max(200, 'Тема не должна превышать 200 символов'),
  message: z
    .string()
    .trim()
    .min(10, 'Сообщение должно содержать минимум 10 символов')
    .max(3000, 'Сообщение не должно превышать 3000 символов'),
})

export type InquiryFormValues = z.infer<typeof inquirySchema>
