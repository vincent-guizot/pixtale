import { describe, it, expect } from 'vitest';
import { AxiosError } from 'axios';
import { getApiErrorMessage } from '@/services/apiClient';

describe('apiClient getApiErrorMessage', () => {
  it('reads canonical 6-key envelope error.details first', () => {
    const err = new AxiosError('Bad Request', 'ERR_BAD_REQUEST', {}, {}, {
      status: 400,
      data: {
        success: false,
        message: 'Validation error',
        data: null,
        meta: null,
        error: { code: 'VALIDATION_ERROR', message: 'Validation error', details: 'email already exists' },
        requestId: 'req-123',
      },
    });
    expect(getApiErrorMessage(err)).toBe('email already exists');
  });

  it('falls back to error.message when error.details is absent', () => {
    const err = new AxiosError('Not Found', 'ERR_BAD_REQUEST', {}, {}, {
      status: 404,
      data: {
        success: false,
        message: 'Post not found',
        data: null,
        meta: null,
        error: { code: 'NOT_FOUND', message: 'Post not found' },
        requestId: 'req-456',
      },
    });
    expect(getApiErrorMessage(err)).toBe('Post not found');
  });

  it('returns default message for non-axios errors', () => {
    expect(getApiErrorMessage(new Error('network blip'))).toBe('Terjadi kesalahan, coba lagi.');
  });
});
