import { useMutation, type UseMutationResult } from '@tanstack/react-query'
import { authService } from '../services/auth.service'
import type { ForgotPasswordResponse } from '../types/auth.dto'
import type { ForgotPasswordInput } from '../types/auth.schema'

export function useForgotPassword(): UseMutationResult<
  ForgotPasswordResponse,
  unknown,
  ForgotPasswordInput
> {
  return useMutation({
    mutationFn: (payload: ForgotPasswordInput) => authService.forgotPassword(payload),
  })
}

export function useResetPassword(): UseMutationResult<
  void,
  unknown,
  { token: string; newPassword: string }
> {
  return useMutation({
    mutationFn: (payload: { token: string; newPassword: string }) =>
      authService.resetPassword(payload),
  })
}
