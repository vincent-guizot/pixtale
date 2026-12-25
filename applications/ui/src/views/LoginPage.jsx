'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import Link from 'next/link';
import { ShieldCheck, Sparkles } from 'lucide-react';
import { loginSchema } from '@/schemas/auth.schema';
import { useLogin } from '@/hooks/useAuth';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Logo } from '@/components/layout/Logo';

const DEMO_ACCOUNTS = [
  {
    label: 'Demo Member',
    sublabel: 'dino@mail.com',
    email: 'dino@mail.com',
    password: '123',
    isAdmin: false,
  },
  {
    label: 'Demo Admin CMS',
    sublabel: 'tests@mail.com',
    email: 'tests@mail.com',
    password: '123',
    isAdmin: true,
  },
];

export default function LoginPage() {
  const login = useLogin();
  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm({ resolver: zodResolver(loginSchema) });

  const onSubmit = handleSubmit((values) => login.mutate(values));

  const handleDemoLogin = (account) => {
    setValue('email', account.email);
    setValue('password', account.password);
    login.mutate({ email: account.email, password: account.password });
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[var(--color-navy)] px-4 py-8">
      <div className="w-full max-w-sm rounded-2xl bg-white p-8 shadow-xl">
        <div className="flex justify-center mb-6">
          <Logo size="lg" />
        </div>
        <h1 className="text-xl font-bold text-center text-[var(--color-navy)]">Welcome back</h1>
        <p className="text-sm text-center text-gray-400 mt-1 mb-6">Login to keep sharing your moments</p>

        <form onSubmit={onSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="email">Email</Label>
            <Input id="email" type="email" placeholder="you@example.com" {...register('email')} />
            {errors.email && <p className="text-xs text-red-500">{errors.email.message}</p>}
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="password">Password</Label>
            <Input id="password" type="password" placeholder="••••••••" {...register('password')} />
            {errors.password && <p className="text-xs text-red-500">{errors.password.message}</p>}
          </div>
          <Button type="submit" className="w-full" disabled={login.isPending}>
            {login.isPending ? 'Logging in...' : 'Login'}
          </Button>
        </form>

        {/* Demo Account Quick Access */}
        <div className="mt-6 rounded-xl border border-gray-100 bg-gray-50/80 p-3">
          <p className="text-[11px] font-bold uppercase tracking-wider text-gray-400 text-center mb-2">
            Coba Akun Demo (pw: 123)
          </p>
          <div className="grid grid-cols-2 gap-2">
            {DEMO_ACCOUNTS.map((acc) => (
              <button
                key={acc.email}
                type="button"
                disabled={login.isPending}
                onClick={() => handleDemoLogin(acc)}
                className="flex flex-col items-start rounded-lg border border-gray-200 bg-white px-2.5 py-2 text-left transition-colors hover:border-[var(--color-orange)] hover:bg-orange-50/40 disabled:opacity-50 cursor-pointer"
              >
                <span className="inline-flex items-center gap-1 text-xs font-bold text-[var(--color-navy)]">
                  {acc.isAdmin ? (
                    <ShieldCheck className="h-3.5 w-3.5 text-[var(--color-orange)]" />
                  ) : (
                    <Sparkles className="h-3.5 w-3.5 text-[var(--color-orange)]" />
                  )}
                  {acc.label}
                </span>
                <span className="mt-0.5 text-[10px] text-gray-400 truncate w-full">{acc.sublabel}</span>
              </button>
            ))}
          </div>
        </div>

        <p className="mt-6 text-center text-sm text-gray-500">
          Belum punya akun?{' '}
          <Link href="/register" className="font-semibold text-[var(--color-orange)] hover:underline">
            Register
          </Link>
        </p>
      </div>
    </div>
  );
}
