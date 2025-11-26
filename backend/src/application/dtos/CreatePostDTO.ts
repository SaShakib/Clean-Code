import { z } from 'zod';

export const CreatePostDTOSchema = z.object({
  title: z.string().min(1, 'Title is required'),
  content: z.string().optional(),
  published: z.boolean().default(false),
});

export type CreatePostDTO = z.infer<typeof CreatePostDTOSchema>;

