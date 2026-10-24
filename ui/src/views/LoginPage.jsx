'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import Link from 'next/link';
import { loginSchema } from '@/schemas/auth.schema';
import { useLogin } from '@/hooks/useAuth';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Logo } from '@/components/layout/Logo';

export default function LoginPage() {
  const login = useLogin();
  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm({ resolver: zodResolver(loginSchema) });

  const onSubmit = handleSubmit((values) => login.mutate(values));

  return (
    <div className="h-full w-full flex flex-col justify-between p-6 bg-white overflow-y-auto scrollbar-hide">
      <div className="pt-8 pb-4 text-center">
        <div className="flex justify-center mb-4">
          <Logo size="lg" />
        </div>
        <h1 className="text-xl font-bold text-[var(--color-navy)]">Welcome back</h1>
        <p className="text-xs text-gray-400 mt-1">Login to keep sharing your moments</p>
      </div>

      <div className="w-full my-auto py-4">
        <form onSubmit={onSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="email" className="text-xs font-semibold text-gray-600">Email</Label>
            <Input
              id="email"
              type="email"
              placeholder="you@example.com"
              className="h-11 rounded-xl"
              {...register('email')}
            />
            {errors.email && <p className="text-xs text-red-500">{errors.email.message}</p>}
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="password" className="text-xs font-semibold text-gray-600">Password</Label>
            <Input
              id="password"
              type="password"
              placeholder="••••••••"
              className="h-11 rounded-xl"
              {...register('password')}
            />
            {errors.password && <p className="text-xs text-red-500">{errors.password.message}</p>}
          </div>
          <Button type="submit" className="w-full h-11 rounded-xl font-semibold mt-2" disabled={login.isPending}>
            {login.isPending ? 'Logging in...' : 'Login'}
          </Button>
        </form>

        {/* Quick Demo Credentials */}
        <div className="mt-4 p-3 bg-gray-50 rounded-xl border border-gray-100 text-center">
          <p className="text-[11px] text-gray-400">Demo Akun Cepat:</p>
          <button
            type="button"
            onClick={() => {
              setValue('email', 'johndoe@example.com');
              setValue('password', 'password123');
            }}
            className="text-xs text-[var(--color-navy)] font-mono hover:text-[var(--color-orange)] transition-colors cursor-pointer"
          >
            johndoe@example.com / password123
          </button>
        </div>
      </div>

      <div className="pb-6 text-center text-xs text-gray-500">
        Belum punya akun?{' '}
        <Link href="/register" className="font-semibold text-[var(--color-orange)] hover:underline">
          Register
        </Link>
      </div>
    </div>
  );
}
