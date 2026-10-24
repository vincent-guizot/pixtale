'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import Link from 'next/link';
import { registerSchema } from '@/schemas/auth.schema';
import { useRegister } from '@/hooks/useAuth';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Logo } from '@/components/layout/Logo';

export default function RegisterPage() {
  const registerUser = useRegister();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({ resolver: zodResolver(registerSchema) });

  const onSubmit = handleSubmit((values) => registerUser.mutate(values));

  return (
    <div className="h-full w-full flex flex-col justify-between p-6 bg-white overflow-y-auto scrollbar-hide">
      <div className="pt-6 pb-2 text-center">
        <div className="flex justify-center mb-3">
          <Logo size="lg" />
        </div>
        <h1 className="text-xl font-bold text-[var(--color-navy)]">Create your account</h1>
        <p className="text-xs text-gray-400 mt-1">Share your moments with the world 🧡</p>
      </div>

      <div className="w-full my-auto py-2">
        <form onSubmit={onSubmit} className="space-y-3.5">
          <div className="space-y-1.5">
            <Label htmlFor="username" className="text-xs font-semibold text-gray-600">Username</Label>
            <Input
              id="username"
              placeholder="johndoe"
              className="h-11 rounded-xl"
              {...register('username')}
            />
            {errors.username && <p className="text-xs text-red-500">{errors.username.message}</p>}
          </div>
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
              placeholder="Minimal 6 karakter"
              className="h-11 rounded-xl"
              {...register('password')}
            />
            {errors.password && <p className="text-xs text-red-500">{errors.password.message}</p>}
          </div>
          <Button type="submit" className="w-full h-11 rounded-xl font-semibold mt-2" disabled={registerUser.isPending}>
            {registerUser.isPending ? 'Creating account...' : 'Register'}
          </Button>
        </form>
      </div>

      <div className="pb-6 text-center text-xs text-gray-500">
        Udah punya akun?{' '}
        <Link href="/login" className="font-semibold text-[var(--color-orange)] hover:underline">
          Login
        </Link>
      </div>
    </div>
  );
}
