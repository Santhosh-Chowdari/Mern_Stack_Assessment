import { Formik, Form, Field, ErrorMessage } from 'formik';
import * as Yup from 'yup';
import { useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { toast } from 'sonner';
import { useAppDispatch, useAppSelector } from '@/app/hooks';
import { login } from '@/features/auth/authSlice';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

const schema = Yup.object({
  email: Yup.string().email('Invalid email').required('Required'),
  password: Yup.string()
    .matches(/^(?=.*[A-Z])(?=.*\d).{8,}$/, 'At least 8 chars, 1 uppercase, 1 number')
    .required('Required'),
});

export function LoginPage() {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const loading = useAppSelector((s) => s.auth.loading);
  const accessToken = useAppSelector((s) => s.auth.accessToken);
  const from = (location.state as { from?: string } | null)?.from ?? '/';

  useEffect(() => {
    if (accessToken) navigate(from, { replace: true });
  }, [accessToken, from, navigate]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-primary/15 via-background to-background p-4">
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -left-24 top-20 h-72 w-72 rounded-full bg-primary/20 blur-3xl" />
        <div className="absolute -right-10 bottom-10 h-80 w-80 rounded-full bg-violet-500/15 blur-3xl" />
      </div>
      <Card className="relative z-10 w-full max-w-md border-primary/20 shadow-xl shadow-primary/10">
        <CardHeader className="space-y-1 text-center">
          <CardTitle className="text-2xl font-bold tracking-tight">Welcome back</CardTitle>
          <CardDescription>Sign in to the User Management System</CardDescription>
        </CardHeader>
        <CardContent>
          <Formik
            initialValues={{ email: '', password: '' }}
            validationSchema={schema}
            onSubmit={async (values, { setSubmitting }) => {
              const res = await dispatch(login(values));
              setSubmitting(false);
              if (login.fulfilled.match(res)) {
                toast.success('Signed in successfully');
                navigate(from, { replace: true });
              } else {
                toast.error(String(res.payload ?? 'Login failed'));
              }
            }}
          >
            {({ isSubmitting }) => (
              <Form className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="email">Email</Label>
                  <Field as={Input} id="email" name="email" type="email" autoComplete="email" placeholder="you@company.com" />
                  <ErrorMessage name="email" component="p" className="text-sm text-destructive" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="password">Password</Label>
                  <Field
                    as={Input}
                    id="password"
                    name="password"
                    type="password"
                    autoComplete="current-password"
                    placeholder="••••••••"
                  />
                  <ErrorMessage name="password" component="p" className="text-sm text-destructive" />
                </div>
                <Button type="submit" className="w-full" disabled={loading || isSubmitting}>
                  {loading || isSubmitting ? 'Signing in…' : 'Sign in'}
                </Button>
              </Form>
            )}
          </Formik>
        </CardContent>
      </Card>
    </div>
  );
}
