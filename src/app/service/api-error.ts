import { HttpErrorResponse } from '@angular/common/http';

/** Field level error returned by the Spring Boot GlobalExceptionHandler. */
export interface ApiFieldError {
  field: string;
  message: string;
}

/** Error body returned by the DS1 backend (see exception/ErrorResponse.java). */
export interface ApiError {
  timestamp?: string;
  status?: number;
  error?: string;
  message?: string;
  path?: string;
  errors?: ApiFieldError[];
}

/**
 * Turns any HTTP error into a message that can be shown to the user.
 *
 * The backend returns a consistent JSON body:
 *   { timestamp, status, error, message, path, errors: [{field, message}] }
 * so the message, the field errors, or the HTTP status are used to build a
 * readable explanation (404 => "resource does not exist", 409 => conflict...).
 */
export function extractErrorMessage(error: unknown): string {
  if (!(error instanceof HttpErrorResponse)) {
    return 'An unexpected error occurred. Please try again.';
  }

  if (error.status === 0) {
    return 'Cannot reach the backend API. Make sure Spring Boot is running on http://localhost:8081.';
  }

  const body = error.error as ApiError | undefined;

  if (body?.errors?.length) {
    return body.errors.map((detail) => `${detail.field}: ${detail.message}`).join(' | ');
  }

  if (body?.message) {
    return body.message;
  }

  if (error.status === 404) {
    return 'The requested resource does not exist.';
  }

  if (error.status === 409) {
    return 'The operation conflicts with the current data. It may already exist or be referenced elsewhere.';
  }

  return `The request failed (HTTP ${error.status}). Please check your data and try again.`;
}
