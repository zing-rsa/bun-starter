import { z } from 'zod'

const schema = z.object({
  DATABASE_URL: z.string().min(1, 'DATABASE_URL is required'),
  PORT: z.coerce.number().default(3000),
  NODE_ENV: z.enum(['local', 'development', 'production']).default('local'),
})

const result = schema.safeParse(process.env)

if (!result.success) {
  console.error('Invalid environment variables:', result.error.flatten().fieldErrors)
  process.exit(1)
}

export const env = result.data
