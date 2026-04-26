import { z } from 'zod';

const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const usernameRegex = /^[a-zA-Z0-9._-]+$/;

export const getSigninSchema = () => {
  return z.object({
    email: z
      .string()
      .min(1, { message: 'Email or username is required.' })
      .refine((val) => emailRegex.test(val) || usernameRegex.test(val), {
        message: 'Please enter a valid email address or username (alphanumeric characters, dot, underscore, dash).',
      }),
    password: z.string().min(1, { message: 'Password is required.' }),
    rememberMe: z.boolean().optional(),
  });
};

export type SigninSchemaType = z.infer<ReturnType<typeof getSigninSchema>>;
