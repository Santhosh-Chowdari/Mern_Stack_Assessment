import { Formik, Form, Field, ErrorMessage } from 'formik';
import * as Yup from 'yup';
import { toast } from 'sonner';
import { useAppDispatch, useAppSelector } from '@/app/hooks';
import { updateProfile } from '@/features/auth/authSlice';
import { formatByLine } from '@/utils/formatAudit';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { Skeleton } from '@/components/ui/skeleton';

const schema = Yup.object({
  name: Yup.string().min(2).max(80).required('Required'),
  currentPassword: Yup.string(),
  newPassword: Yup.string().matches(/^(?=.*[A-Z])(?=.*\d).{8,}$/, 'At least 8 chars, 1 uppercase, 1 number'),
  confirmPassword: Yup.string().oneOf([Yup.ref('newPassword')], 'Passwords must match'),
}).test('pw-pair', 'Enter current password to change password', (vals) => {
  if (!vals?.newPassword) return true;
  return Boolean(vals?.currentPassword);
});

export function ProfilePage() {
  const dispatch = useAppDispatch();
  const user = useAppSelector((s) => s.auth.user);

  if (!user) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-10 w-64" />
        <Skeleton className="h-40 w-full max-w-xl" />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-xl space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Profile</h1>
        <p className="text-muted-foreground">Update your name or password.</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Account</CardTitle>
          <CardDescription>
            <span className="block">{formatByLine('Created by', user.createdBy, user.createdAt)}</span>
            <span className="block">{formatByLine('Last updated by', user.updatedBy, user.updatedAt)}</span>
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Formik
            initialValues={{
              name: user.name,
              currentPassword: '',
              newPassword: '',
              confirmPassword: '',
            }}
            validationSchema={schema}
            enableReinitialize
            onSubmit={async (values, { setSubmitting }) => {
              const body: { name?: string; currentPassword?: string; newPassword?: string } = {
                name: values.name,
              };
              if (values.newPassword) {
                body.currentPassword = values.currentPassword;
                body.newPassword = values.newPassword;
              }
              const res = await dispatch(updateProfile(body));
              setSubmitting(false);
              if (updateProfile.fulfilled.match(res)) {
                toast.success('Profile updated');
              } else {
                toast.error(String(res.payload ?? 'Update failed'));
              }
            }}
          >
            {({ isSubmitting }) => (
              <Form className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="name">Name</Label>
                  <Field as={Input} id="name" name="name" />
                  <ErrorMessage name="name" component="p" className="text-sm text-destructive" />
                </div>
                <Separator />
                <p className="text-sm text-muted-foreground">Change password (optional)</p>
                <div className="space-y-2">
                  <Label htmlFor="currentPassword">Current password</Label>
                  <Field as={Input} id="currentPassword" name="currentPassword" type="password" autoComplete="off" />
                  <ErrorMessage name="currentPassword" component="p" className="text-sm text-destructive" />
                </div>
                <div className="grid gap-4 md:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="newPassword">New password</Label>
                    <Field as={Input} id="newPassword" name="newPassword" type="password" />
                    <ErrorMessage name="newPassword" component="p" className="text-sm text-destructive" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="confirmPassword">Confirm</Label>
                    <Field as={Input} id="confirmPassword" name="confirmPassword" type="password" />
                    <ErrorMessage name="confirmPassword" component="p" className="text-sm text-destructive" />
                  </div>
                </div>
                <Button type="submit" disabled={isSubmitting}>
                  {isSubmitting ? 'Saving…' : 'Save changes'}
                </Button>
              </Form>
            )}
          </Formik>
        </CardContent>
      </Card>
    </div>
  );
}
