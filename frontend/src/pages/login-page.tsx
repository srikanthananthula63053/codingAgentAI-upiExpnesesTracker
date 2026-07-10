import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation } from '@tanstack/react-query'
import { Link, useNavigate } from 'react-router-dom'
import { login } from '../services/auth-api'
import { setAccessToken } from '../services/token-storage'

const loginSchema = z.object({
  email: z.string().email('Enter a valid email address'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
})

type LoginFormValues = z.infer<typeof loginSchema>

export function LoginPage() {
  const navigate = useNavigate()
  const {
    register: formRegister,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
  })

  const loginMutation = useMutation({
    mutationFn: login,
    onSuccess: (result) => {
      setAccessToken(result.accessToken)
      navigate('/dashboard')
    },
  })

  const onSubmit = (values: LoginFormValues) => {
    loginMutation.mutate(values)
  }

  return (
    <section className="panel auth-panel">
      <h2 className="panel-title">Sign in</h2>
      <p className="panel-subtitle">Access your tracker dashboard securely.</p>

      <form className="auth-form" onSubmit={handleSubmit(onSubmit)}>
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

        {loginMutation.isError && (
          <small className="error-text">Unable to sign in. Please check credentials.</small>
        )}

        <button type="submit" disabled={loginMutation.isPending}>
          {loginMutation.isPending ? 'Signing in...' : 'Sign in'}
        </button>

        <p className="auth-switch-text">
          New here? <Link to="/register">Create an account</Link>
        </p>
      </form>
    </section>
  )
}
