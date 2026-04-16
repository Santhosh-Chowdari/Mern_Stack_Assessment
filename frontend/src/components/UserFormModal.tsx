import { Formik, Form, Field, ErrorMessage } from 'formik';
import * as Yup from 'yup';
import { useEffect, useState } from 'react';
import { Copy, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { useAppDispatch, useAppSelector } from '@/app/hooks';
import { createUser, updateUser } from '@/features/users/userSlice';
import type { User } from '@/types/user';
import { ROLES } from '@/utils/constants';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

const createSchema = Yup.object({
  name: Yup.string().min(2).max(80).required('Required'),
  email: Yup.string().email().required('Required'),
  role: Yup.mixed<'Admin' | 'Manager' | 'User'>().oneOf(['Admin', 'Manager', 'User']).required(),
  status: Yup.mixed<'active' | 'inactive'>().oneOf(['active', 'inactive']).required(),
  autoGeneratePassword: Yup.boolean(),
  password: Yup.string().when(['autoGeneratePassword'], {
    is: (v: boolean) => !v,
    then: (s) =>
      s
        .matches(/^(?=.*[A-Z])(?=.*\d).{8,}$/, 'At least 8 chars, 1 uppercase, 1 number')
        .required('Password or auto-generate required'),
    otherwise: (s) => s.strip(),
  }),
});

const editSchema = Yup.object({
  name: Yup.string().min(2).max(80).required('Required'),
  email: Yup.string().email().required('Required'),
  role: Yup.mixed<'Admin' | 'Manager' | 'User'>().oneOf(['Admin', 'Manager', 'User']).required(),
  status: Yup.mixed<'active' | 'inactive'>().oneOf(['active', 'inactive']).required(),
  password: Yup.string().matches(/^(?=.*[A-Z])(?=.*\d).{8,}$/, 'At least 8 chars, 1 uppercase, 1 number').optional(),
});

interface Props {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  mode: 'create' | 'edit';
  user?: User | null;
  onSaved?: () => void;
}

export function UserFormModal({ open, onOpenChange, mode, user, onSaved }: Props) {
  const dispatch = useAppDispatch();
  const actor = useAppSelector((s) => s.auth.user);
  const isManager = actor?.role === ROLES.Manager;
  const [generatedPassword, setGeneratedPassword] = useState<string | null>(null);

  useEffect(() => {
    if (!open) setGeneratedPassword(null);
  }, [open]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{mode === 'create' ? 'Create user' : 'Edit user'}</DialogTitle>
        </DialogHeader>

        {mode === 'create' && (
          <Formik
            initialValues={{
              name: '',
              email: '',
              role: 'User' as const,
              status: 'active' as const,
              password: '',
              autoGeneratePassword: false,
            }}
            validationSchema={createSchema}
            onSubmit={async (values, { setSubmitting, resetForm }) => {
              const res = await dispatch(
                createUser({
                  name: values.name,
                  email: values.email,
                  role: values.role,
                  status: values.status,
                  password: values.autoGeneratePassword ? undefined : values.password,
                  autoGeneratePassword: values.autoGeneratePassword,
                }),
              );
              setSubmitting(false);
              if (createUser.fulfilled.match(res)) {
                if (res.payload.generatedPassword) {
                  setGeneratedPassword(res.payload.generatedPassword);
                  toast.success('User created with generated password');
                } else {
                  toast.success('User created');
                  onOpenChange(false);
                }
                resetForm();
                onSaved?.();
              } else {
                toast.error(String(res.payload ?? 'Failed'));
              }
            }}
          >
            {({ isSubmitting, values }) => (
              <Form className="space-y-4">
                {generatedPassword && (
                  <div className="rounded-md border border-emerald-500/30 bg-emerald-500/10 p-3 text-sm">
                    <p className="font-medium text-emerald-700 dark:text-emerald-300">Generated password (shown once)</p>
                    <div className="mt-2 flex items-center justify-between gap-3">
                      <code className="rounded bg-background px-2 py-1">{generatedPassword}</code>
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        onClick={async () => {
                          await navigator.clipboard.writeText(generatedPassword);
                          toast.success('Password copied');
                        }}
                      >
                        <Copy className="mr-1 h-4 w-4" />
                        Copy
                      </Button>
                    </div>
                  </div>
                )}
                <div className="space-y-2">
                  <Label htmlFor="c-name">Name</Label>
                  <Field as={Input} id="c-name" name="name" />
                  <ErrorMessage name="name" component="p" className="text-sm text-destructive" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="c-email">Email</Label>
                  {/* Prevent browser/password-manager auto-fill in the "Create user" modal */}
                  <Field as={Input} id="c-email" name="email" type="email" autoComplete="off" />
                  <ErrorMessage name="email" component="p" className="text-sm text-destructive" />
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-2">
                    <Label>Role</Label>
                    <Field
                      name="role"
                      as="select"
                      className="flex h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
                    >
                      <option value="User">User</option>
                      <option value="Manager">Manager</option>
                      <option value="Admin">Admin</option>
                    </Field>
                  </div>
                  <div className="space-y-2">
                    <Label>Status</Label>
                    <Field
                      name="status"
                      as="select"
                      className="flex h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
                    >
                      <option value="active">Active</option>
                      <option value="inactive">Inactive</option>
                    </Field>
                  </div>
                </div>
                <label className="flex items-center gap-2 text-sm">
                  <Field type="checkbox" name="autoGeneratePassword" />
                  Auto-generate password
                </label>
                {!values.autoGeneratePassword && (
                  <div className="space-y-2">
                    <Label htmlFor="c-password">Password</Label>
                    {/* This is a NEW user password; "new-password" helps avoid filling login creds */}
                    <Field as={Input} id="c-password" name="password" type="password" autoComplete="new-password" />
                    <ErrorMessage name="password" component="p" className="text-sm text-destructive" />
                  </div>
                )}
                <div className="flex justify-end gap-2">
                  <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
                    Cancel
                  </Button>
                  <Button type="submit" disabled={isSubmitting}>
                    {isSubmitting ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
                    {isSubmitting ? 'Saving…' : 'Create'}
                  </Button>
                </div>
              </Form>
            )}
          </Formik>
        )}

        {mode === 'edit' && user && (
          <Formik
            enableReinitialize
            initialValues={{
              name: user.name,
              email: user.email,
              role: user.role,
              status: user.status,
              password: '',
            }}
            validationSchema={editSchema}
            onSubmit={async (values, { setSubmitting }) => {
              const body: Record<string, unknown> = {
                name: values.name,
                email: values.email,
                status: values.status,
              };
              if (!isManager) {
                body.role = values.role;
              }
              if (values.password) {
                body.password = values.password;
              }
              const res = await dispatch(updateUser({ id: user._id, body }));
              setSubmitting(false);
              if (updateUser.fulfilled.match(res)) {
                toast.success('User updated');
                onOpenChange(false);
                onSaved?.();
              } else {
                toast.error(String(res.payload ?? 'Failed'));
              }
            }}
          >
            {({ isSubmitting }) => (
              <Form className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="e-name">Name</Label>
                  <Field as={Input} id="e-name" name="name" />
                  <ErrorMessage name="name" component="p" className="text-sm text-destructive" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="e-email">Email</Label>
                  <Field as={Input} id="e-email" name="email" type="email" />
                  <ErrorMessage name="email" component="p" className="text-sm text-destructive" />
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-2">
                    <Label>Role</Label>
                    <Field
                      name="role"
                      as="select"
                      disabled={isManager}
                      className="flex h-10 w-full rounded-md border border-input bg-background px-3 text-sm disabled:opacity-60"
                    >
                      <option value="User">User</option>
                      <option value="Manager">Manager</option>
                      <option value="Admin">Admin</option>
                    </Field>
                    {isManager && <p className="text-xs text-muted-foreground">Managers cannot change roles.</p>}
                  </div>
                  <div className="space-y-2">
                    <Label>Status</Label>
                    <Field
                      name="status"
                      as="select"
                      className="flex h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
                    >
                      <option value="active">Active</option>
                      <option value="inactive">Inactive</option>
                    </Field>
                  </div>
                </div>
                {!isManager && (
                  <div className="space-y-2">
                    <Label htmlFor="e-password">New password (optional)</Label>
                    <Field as={Input} id="e-password" name="password" type="password" autoComplete="new-password" />
                    <ErrorMessage name="password" component="p" className="text-sm text-destructive" />
                  </div>
                )}
                <div className="flex justify-end gap-2">
                  <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
                    Cancel
                  </Button>
                  <Button type="submit" disabled={isSubmitting}>
                    {isSubmitting ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
                    {isSubmitting ? 'Saving…' : 'Save'}
                  </Button>
                </div>
              </Form>
            )}
          </Formik>
        )}
      </DialogContent>
    </Dialog>
  );
}
