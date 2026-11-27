import { describe, expect, it, vi } from 'vitest'
import { apiErrorHandler, handleApiError } from './apiErrorHandler'
import { ApiError } from './apiHelper'

describe('API Error Handling', () => {
  describe('apiErrorHandler', () => {
    it('should handle network errors', async () => {
      const error = new TypeError('Network request failed')
      const result = await apiErrorHandler(error)

      expect(result).toBeDefined()
      expect(result.message).toContain('Network')
    })

    it('should handle API errors with status codes', async () => {
      const apiError = new ApiError('Not Found', 404)
      const result = await apiErrorHandler(apiError)

      expect(result).toBeDefined()
      expect(result.code).toBe('NOT_FOUND')
    })

    it('should handle authorization errors', async () => {
      const authError = new ApiError('Unauthorized', 401)

      // Mock token refresh
      vi.spyOn(global, 'fetch').mockResolvedValueOnce({
        ok: true,
        json: async () => ({ token: 'new-token' })
      } as Response)

      const result = await apiErrorHandler(authError)

      expect(result).toBeDefined()
      expect(result.code).toBe('AUTH_TOKEN_EXPIRED')
    })
  })

  describe('handleApiError', () => {
    it('should format error for frontend display', async () => {
      const apiError = new ApiError(
        'Validation Failed',
        400,
        { field: 'email', message: 'Invalid email format' }
      )

      const result = handleApiError(apiError)

      expect(typeof result).toBe('string')
      expect(result).toContain('Validation Failed')
    })

    it('should handle generic errors without ApiError class', async () => {
      const error = new Error('Something went wrong')
      const result = handleApiError(error)

      expect(typeof result).toBe('string')
    })

    it('should handle unknown error types gracefully', async () => {
      const unknownError = { __nonSerializable__: true }
      const result = await apiErrorHandler(unknownError)

      expect(result).toBeDefined()
    })
  })
})