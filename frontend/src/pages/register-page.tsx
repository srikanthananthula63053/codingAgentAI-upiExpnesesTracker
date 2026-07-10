import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation } from '@tanstack/react-query'
import { Link, useNavigate } from 'react-router-dom'
import { register as registerAccount } from '../services/auth-api'
import { setAccessToken } from '../services/token-storage'

const registerSchema = z
  .object({
    fullName: z
      .string()
      .trim()
      .min(2, 'Full name must be at least 2 characters')
      .max(120, 'Full name must be at most 120 characters'),
    email: z.string().trim().email('Enter a valid email address'),
    password: z.string().min(8, 'Password must be at least 8 characters'),
    confirmPassword: z.string().min(8, 'Confirm your password'),
  })
  .refine((values) => values.password === values.confirmPassword, {
    path: ['confirmPassword'],
    message: 'Passwords do not match',
  })

type RegisterFormValues = z.infer<typeof registerSchema>

export function RegisterPage() {
  const navigate = useNavigate()
  const {
    register: formRegister,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
  })

  const registerMutation = useMutation({
    mutationFn: registerAccount,
    onSuccess: (result) => {
      setAccessToken(result.accessToken)
      navigate('/dashboard')
    },
  })

  const onSubmit = (values: RegisterFormValues) => {
    registerMutation.mutate({
      fullName: values.fullName.trim(),
      email: values.email.trim().toLowerCase(),
      password: values.password,
    })
  }

  return (
    <section className="panel auth-panel">
      <h2 className="panel-title">Create account</h2>
      <p className="panel-subtitle">Start tracking your UPI expenses in minutes.</p>

      <form className="auth-form" onSubmit={handleSubmit(onSubmit)}>
        <label>
          Full name
          <input type="text" {...formRegister('fullName')} />
          {errors.fullName && <small className="error-text">{errors.fullName.message}</small>}
        </label>

        <label>
          Email
          <input type="email" {...formRegister('email')} />
          {errors.email && <small className="error-text">{errors.email.message}</small>}
        </label>

        <label>
          Password
          <input type="password" {...formRegister('password')} />
          {errors.password && <small className="error-text">{errors.password.message}</small>}
        </label>

        <label>
          Confirm password
          <input type="password" {...formRegister('confirmPassword')} />
          {errors.confirmPassword && (
            <small className="error-text">{errors.confirmPassword.message}</small>
          )}
        </label>

        {registerMutation.isError && (
          <small className="error-text">
            Unable to create account. That email may already be registered.
          </small>
        )}

        <button type="submit" disabled={registerMutation.isPending}>
          {registerMutation.isPending ? 'Creating account...' : 'Create account'}
        </button>

        <p className="auth-switch-text">
          Already have an account? <Link to="/login">Sign in</Link>
        </p>
      </form>
    </section>
  )
}
