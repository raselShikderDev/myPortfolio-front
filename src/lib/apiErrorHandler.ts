import { ApiError } from './apiHelper'

const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:5000'

interface ApiErrorMetadata {
  path: string
  method?: string
  field?: string
  details?: unknown
}

/**
 * Comprehensive error handler for API calls
 * Handles network errors, authentication, validation, and server errors
 */
export async function apiErrorHandler(error: unknown): Promise<ApiResponse> {
  // Handle TypeError (network errors)
  if (error instanceof TypeError) {
    return {
      success: false,
      code: 'NETWORK_ERROR',
      message: 'Network error: Unable to connect to the server. Please check your internet connection.',
      details: {
        originalError: error.message,
        suggestion: 'Verify your internet connection and try again'
      }
    }
  }

  // Handle ApiError with status codes
  if (error instanceof ApiError) {
    // 401 Unauthorized - Attempt to refresh token
    if (error.status === 401) {
      try {
        const refreshResponse = await fetch(`${API_BASE_URL}/auth/generate-token`, {
          method: 'POST',
          credentials: 'include'
        })

        if (refreshResponse.ok) {
          const refreshData = await refreshResponse.json()
          return {
            success: false,
            code: 'AUTH_TOKEN_EXPIRED',
            message: 'Session expired. Please refresh your page.',
            requiresAuth: true,
            token: refreshData.token
          }
        }
      } catch {
        return {
          success: false,
          code: 'AUTH_TOKEN_REFRESH_FAILED',
          message: 'Authentication failed. Please log in again.',
          requiresAuth: true
        }
      }
    }

    // 400 Bad Request - Validation errors
    if (error.status === 400) {
      return {
        success: false,
        code: 'VALIDATION_ERROR',
        message: `Validation failed: ${error.message}`,
        details: error.metadata?.field
      }
    }

    // 403 Forbidden
    if (error.status === 403) {
      return {
        success: false,
        code: 'FORBIDDEN',
        message: 'Access denied. You do not have permission to perform this action.',
        requiresAuth: false
      }
    }

    // 404 Not Found
    if (error.status === 404) {
      return {
        success: false,
        code: 'NOT_FOUND',
        message: `Resource not found: ${error.message}`,
        requiresAuth: false
      }
    }

    // 500 Internal Server Error
    if (error.status === 500) {
      return {
        success: false,
        code: 'SERVER_ERROR',
        message: 'Server error occurred. please try again later.',
        isServerError: true
      }
    }

    return {
      success: false,
      code: error.status?.toString() || 'API_ERROR',
      message: error.message,
      details: (error as any).metadata
    }
  }

  // Handle standard Error
  if (error instanceof Error) {
    return {
      success: false,
      code: 'GENERIC_ERROR',
      message: error.message || 'An unexpected error occurred'
    }
  }

  // Handle unknown error type
  return {
    success: false,
    code: 'UNKNOWN_ERROR',
    message: 'An unexpected error occurred',
    details: { error }
  }
}

/**
 * Client-side error formatter for UI display
 */
export function handleApiError(error: unknown): string {
  if (typeof error === 'string') {
    return error
  }

  if (error instanceof Error || 'message' in error) {
    return (error as Error).message || 'An error occurred'
  }

  if (typeof error === 'object' && error !== null) {
    const apiError = error as ApiError
    if ('message' in apiError) {
      return apiError.message
    }

    const errorObj = error as { code?: number; message?: string }
    if (errorObj.code) {
      const errorMessages: Record<number, string> = {
        400: 'Invalid request data',
        401: 'Authentication required',
        403: 'Access forbidden',
        404: 'Resource not found',
        409: 'Conflict occurred',
        500: 'Server error occurred',
        503: 'Service unavailable'
      }
      return errorMessages[errorObj.code] || `Error ${errorObj.code}`
    }
  }

  return 'An unexpected error occurred'
}

export interface ApiResponse {
  success: boolean
  code: string
  message: string
  data?: unknown
  details?: unknown
  requiresAuth?: boolean
  isServerError?: boolean
}