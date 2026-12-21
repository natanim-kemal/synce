import { BadRequestException, Injectable, UnauthorizedException, ConflictException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { PrismaService } from '../prisma/prisma.service';
import * as bcrypt from 'bcrypt';
import { Prisma } from '@prisma/client';

const PASSWORD_MIN_LENGTH = 10;

export function passwordProblems(password: string): string[] {
    const problems: string[] = [];
    if (password.length < PASSWORD_MIN_LENGTH) {
        problems.push(`at least ${PASSWORD_MIN_LENGTH} characters`);
    }
    if (!/[a-z]/.test(password)) {
        problems.push('a lowercase letter');
    }
    if (!/[A-Z]/.test(password)) {
        problems.push('an uppercase letter');
    }
    if (!/\d/.test(password)) {
        problems.push('a number');
    }
    if (!/[^A-Za-z0-9]/.test(password)) {
        problems.push('a symbol');
    }
    return problems;
}

@Injectable()
export class AuthService {
    constructor(
        private prisma: PrismaService,
        private jwtService: JwtService,
    ) { }

    async validateUser(email: string, pass: string): Promise<any> {
        const user = await this.prisma.user.findUnique({ where: { email } });
        if (user && (await bcrypt.compare(pass, user.password))) {
            const { password, ...result } = user;
            return result;
        }
        return null;
    }

    async login(user: any) {
        const payload = { email: user.email, sub: user.id };
        return {
            accessToken: this.jwtService.sign(payload),
            user,
        };
    }

    async register(data: any) {
        const password = typeof data?.password === 'string' ? data.password : '';
        const problems = passwordProblems(password);
        if (problems.length > 0) {
            throw new BadRequestException(`Password must contain ${problems.join(', ')}`);
        }
        const hashedPassword = await bcrypt.hash(password, 10);
        try {
            const user = await this.prisma.user.create({
                data: {
                    email: data.email,
                    password: hashedPassword,
                },
            });
            const { password, ...result } = user;
            return this.login(result);
        } catch (error) {
            if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
                throw new ConflictException('User with this email already exists');
            }
            throw error;
        }
    }
}
