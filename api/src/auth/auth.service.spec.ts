
import { Test, TestingModule } from '@nestjs/testing';
import { JwtService } from '@nestjs/jwt';
import { UnauthorizedException } from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { createHash } from 'crypto';

import { AuthService } from './auth.service';
import { PrismaService } from '../prisma/prisma.service';

jest.mock('bcrypt', () => ({
  hash: jest.fn(),
  compare: jest.fn(),
}));

describe('AuthService', () => {
  let service: AuthService;

  const prismaMock = {
    user: {
      findUnique: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
    },
    passwordResetToken: {
      findUnique: jest.fn(),
      create: jest.fn(),
      updateMany: jest.fn(),
    },
    $transaction: jest.fn(),
  };

  const jwtMock = {
    signAsync: jest.fn(),
  };

  const originalEnv = { ...process.env };

  beforeEach(async () => {
    jest.clearAllMocks();

    process.env.FRONTEND_URL = 'http://localhost:5173';
    process.env.RESEND_API_KEY = 'test-api-key';
    process.env.MAIL_FROM = 'Library Management <onboarding@resend.dev>';

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        {
          provide: PrismaService,
          useValue: prismaMock,
        },
        {
          provide: JwtService,
          useValue: jwtMock,
        },
      ],
    }).compile();

    service = module.get<AuthService>(AuthService);
  });

  afterAll(() => {
    process.env = originalEnv;
    jest.restoreAllMocks();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('forgotPassword', () => {
    it('should return a generic response when the email does not exist', async () => {
      prismaMock.user.findUnique.mockResolvedValue(null);

      const result = await service.forgotPassword({
        email: 'unknown@example.com',
      });

      expect(result.message).toContain('If an account exists');
      expect(prismaMock.passwordResetToken.create).not.toHaveBeenCalled();
    });

    it('should create a hashed reset token and send an email', async () => {
      const user = {
        id: 1,
        email: 'test@example.com',
      };

      prismaMock.user.findUnique.mockResolvedValue(user);
      prismaMock.passwordResetToken.updateMany.mockResolvedValue({
        count: 0,
      });
      prismaMock.passwordResetToken.create.mockResolvedValue({
        id: 1,
      });

      const fetchMock = jest
        .spyOn(global, 'fetch')
        .mockResolvedValue({
          ok: true,
          text: jest.fn().mockResolvedValue(''),
        } as unknown as Response);

      const result = await service.forgotPassword({
        email: user.email,
      });

      expect(result.message).toContain('If an account exists');

      expect(prismaMock.passwordResetToken.updateMany).toHaveBeenCalled();

      const tokenData =
        prismaMock.passwordResetToken.create.mock.calls[0][0].data;

      expect(tokenData.userId).toBe(user.id);
      expect(tokenData.tokenHash).toMatch(/^[a-f0-9]{64}$/);
      expect(tokenData.expiresAt).toBeInstanceOf(Date);

      const emailRequest = JSON.parse(
        fetchMock.mock.calls[0][1]?.body as string,
      );

      expect(emailRequest.to).toEqual([user.email]);
      expect(emailRequest.html).toContain('/reset-password?token=');

      const rawToken = new URL(
        emailRequest.html.match(/href="([^"]+)"/)[1],
      ).searchParams.get('token');

      expect(
        createHash('sha256').update(rawToken!).digest('hex'),
      ).toBe(tokenData.tokenHash);
    });
  });

  describe('resetPassword', () => {
    const rawToken = 'a'.repeat(64);

    const resetToken = {
      id: 10,
      userId: 1,
      tokenHash: createHash('sha256')
        .update(rawToken)
        .digest('hex'),
      expiresAt: new Date(Date.now() + 30 * 60 * 1000),
      usedAt: null,
    };

    it('should reject an unknown reset token', async () => {
      prismaMock.passwordResetToken.findUnique.mockResolvedValue(null);

      await expect(
        service.resetPassword({
          token: rawToken,
          newPassword: 'NewPassword123',
        }),
      ).rejects.toThrow(UnauthorizedException);
    });

    it('should reject an expired reset token', async () => {
      prismaMock.passwordResetToken.findUnique.mockResolvedValue({
        ...resetToken,
        expiresAt: new Date(Date.now() - 1000),
      });

      await expect(
        service.resetPassword({
          token: rawToken,
          newPassword: 'NewPassword123',
        }),
      ).rejects.toThrow(UnauthorizedException);
    });

    it('should reject an already-used reset token', async () => {
      prismaMock.passwordResetToken.findUnique.mockResolvedValue({
        ...resetToken,
        usedAt: new Date(),
      });

      await expect(
        service.resetPassword({
          token: rawToken,
          newPassword: 'NewPassword123',
        }),
      ).rejects.toThrow(UnauthorizedException);
    });

    it('should update the password and consume the token', async () => {
      prismaMock.passwordResetToken.findUnique.mockResolvedValue(resetToken);

      (bcrypt.hash as jest.Mock).mockResolvedValue('new-password-hash');

      const transactionMock = {
        passwordResetToken: {
          updateMany: jest
            .fn()
            .mockResolvedValueOnce({ count: 1 })
            .mockResolvedValueOnce({ count: 0 }),
        },
        user: {
          update: jest.fn().mockResolvedValue({ id: 1 }),
        },
      };

      prismaMock.$transaction.mockImplementation(
        async (callback) => callback(transactionMock),
      );

      const result = await service.resetPassword({
        token: rawToken,
        newPassword: 'NewPassword123',
      });

      expect(result.message).toContain('reset successfully');

      expect(bcrypt.hash).toHaveBeenCalledWith(
        'NewPassword123',
        12,
      );

      expect(
        transactionMock.passwordResetToken.updateMany,
      ).toHaveBeenCalledTimes(2);

      expect(transactionMock.user.update).toHaveBeenCalledWith({
        where: { id: resetToken.userId },
        data: { passwordHash: 'new-password-hash' },
      });
    });

    it('should reject a token that has already been consumed during the transaction', async () => {
      prismaMock.passwordResetToken.findUnique.mockResolvedValue(resetToken);

      (bcrypt.hash as jest.Mock).mockResolvedValue('new-password-hash');

      const transactionMock = {
        passwordResetToken: {
          updateMany: jest.fn().mockResolvedValue({ count: 0 }),
        },
        user: {
          update: jest.fn(),
        },
      };

      prismaMock.$transaction.mockImplementation(
        async (callback) => callback(transactionMock),
      );

      await expect(
        service.resetPassword({
          token: rawToken,
          newPassword: 'NewPassword123',
        }),
      ).rejects.toThrow(UnauthorizedException);

      expect(transactionMock.user.update).not.toHaveBeenCalled();
    });
  });
});
