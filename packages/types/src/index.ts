// Request/response models — no DB or framework concerns

export interface UserResponse {
  id: string
  name: string
  email: string
}

export interface CreateUserRequest {
  name: string
  email: string
}
