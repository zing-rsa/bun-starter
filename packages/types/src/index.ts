// Request/response models — no DB concerns, no Drizzle, no Hono

export interface UserResponse {
  id: string
  name: string
  email: string
}

export interface CreateUserRequest {
  name: string
  email: string
}
