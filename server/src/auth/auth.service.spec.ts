import { BadRequestException } from '@nestjs/common';
import { AuthService, passwordProblems } from './auth.service';
import { PrismaService } from '../prisma/prisma.service';
import { JwtService } from '@nestjs/jwt';

describe('AuthService', () => {
  let service: AuthService;
  let prisma: any;
  let jwt: any;

  beforeEach(() => {
    prisma = { user: { create: jest.fn() } };
    jwt = { sign: jest.fn().mockReturnValue('token') };
    service = new AuthService(prisma as PrismaService, jwt as JwtService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('rejects passwords shorter than 10 characters', async () => {
    await expect(service.register({ email: 'a@b.c', password: 'Ab1!xyz' })).rejects.toBeInstanceOf(BadRequestException);
    expect(prisma.user.create).not.toHaveBeenCalled();
  });

  it('requires lower, upper, digit and symbol classes', () => {
    expect(passwordProblems('abcdefghij')).toEqual(['an uppercase letter', 'a number', 'a symbol']);
    expect(passwordProblems('ABCDEFGHIJ')).toEqual(['a lowercase letter', 'a number', 'a symbol']);
    expect(passwordProblems('Abcdefghij')).toEqual(['a number', 'a symbol']);
    expect(passwordProblems('Abcdefgh12')).toEqual(['a symbol']);
    expect(passwordProblems('Abcdefg1!')).toEqual(['at least 10 characters']);
    expect(passwordProblems('Abcdefgh1!')).toEqual([]);
  });

  it('registers a strong password', async () => {
    prisma.user.create.mockResolvedValue({ id: 'u1', email: 'a@b.c', password: 'hashed' });

    await expect(service.register({ email: 'a@b.c', password: 'Abcdefgh1!' })).resolves.toEqual({
      accessToken: 'token',
      user: { id: 'u1', email: 'a@b.c' },
    });
    expect(prisma.user.create).toHaveBeenCalledWith(expect.objectContaining({
      data: expect.objectContaining({ email: 'a@b.c' }),
    }));
  });

  it('rejects a password without a value', async () => {
    await expect(service.register({ email: 'a@b.c' })).rejects.toBeInstanceOf(BadRequestException);
    expect(prisma.user.create).not.toHaveBeenCalled();
  });
});
