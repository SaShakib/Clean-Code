import { z } from 'zod';

// DTO - Data Transfer Object for validation
export const CreateUserDTOSchema = z.object({
  email: z.string().email('Invalid email format'),
  name: z.string().min(1, 'Name is required').optional(),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

export type CreateUserDTO = z.infer<typeof CreateUserDTOSchema>;

