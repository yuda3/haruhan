import React from 'react';
import { act, renderHook, waitFor } from '@testing-library/react-native';
import { AuthProvider, useAuth } from '../../contexts/AuthContext';
import { storageService } from '../../services/storageService';

jest.mock('expo-crypto', () => ({ randomUUID: jest.fn() }));
jest.mock('../../services/storageService', () => ({
  storageService: { getUser: jest.fn(), saveUser: jest.fn() },
}));

it('changes the animal without replacing the existing learner or losing their level', async () => {
  const user = { id: 'existing', name: 'はる', level: 'beginner', character: '🐶', createdAt: '2026-01-01' };
  (storageService.getUser as jest.Mock).mockResolvedValue(user);
  const { result } = renderHook(() => useAuth(), { wrapper: AuthProvider });
  await waitFor(() => expect(result.current.user).toEqual(user));
  await act(async () => { await result.current.updateCharacter('🐰'); });
  const updated = { ...user, character: '🐰' };
  expect(storageService.saveUser).toHaveBeenCalledWith(updated);
  expect(result.current.user).toEqual(updated);

  (storageService.saveUser as jest.Mock).mockRejectedValueOnce(new Error('storage full'));
  await expect(result.current.updateCharacter('🐯')).rejects.toThrow('storage full');
  expect(result.current.user).toEqual(updated);
});
