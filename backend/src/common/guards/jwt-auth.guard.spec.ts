import type { ExecutionContext } from '@nestjs/common';
import type { Reflector } from '@nestjs/core';
import { vi } from 'vitest';
import { JwtAuthGuard } from './jwt-auth.guard.js';

function createGuard(isPublic: boolean): JwtAuthGuard {
  const reflector = { getAllAndOverride: vi.fn(() => isPublic) };

  return new JwtAuthGuard(reflector as unknown as Reflector);
}

function createContext(type: 'http' | 'ws'): ExecutionContext {
  return {
    getType: () => type,
    getHandler: () => () => undefined,
    getClass: () => class Stub {},
  } as unknown as ExecutionContext;
}

describe('JwtAuthGuard', () => {
  it('melewati konteks WebSocket tanpa menyentuh passport', () => {
    const guard = createGuard(false);

    expect(guard.canActivate(createContext('ws'))).toBe(true);
  });

  it('melewati handler HTTP yang ditandai @Public()', () => {
    const guard = createGuard(true);

    expect(guard.canActivate(createContext('http'))).toBe(true);
  });
});
