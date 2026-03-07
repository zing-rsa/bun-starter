import { z } from 'zod'

const schema = z.object({
  MODE: z.string().default('development'),
  VITE_API_BASE_URL: z.string().default('/'),
})

const result = schema.safeParse(import.meta.env)

if (!result.success) {
  throw new Error(
    `Invalid environment variables: ${JSON.stringify(result.error.flatten().fieldErrors)}`
  )
}

export const env = result.data
