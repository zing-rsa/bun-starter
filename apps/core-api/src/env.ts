import { z } from 'zod'

const schema = z.object({
  DATABASE_URL: z.string().url(),
  PORT: z.coerce.number().default(3000),
  NODE_ENV: z.enum(['local', 'development', 'production']).default('local'),
  BETTER_AUTH_SECRET: z.string().min(1),
  BETTER_AUTH_URL: z.string().url(),
})

const result = schema.safeParse(process.env)

if (!result.success) {
  console.error('Invalid environment variables:', result.error.flatten().fieldErrors)
  process.exit(1)
}

export const env = result.data
