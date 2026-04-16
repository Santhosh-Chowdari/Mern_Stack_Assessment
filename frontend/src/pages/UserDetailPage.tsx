import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { toast } from 'sonner';
import { useAppDispatch, useAppSelector } from '@/app/hooks';
import { clearCurrent, fetchUserById } from '@/features/users/userSlice';
import { formatByLine } from '@/utils/formatAudit';
import { ROLES } from '@/utils/constants';
import { UserFormModal } from '@/components/UserFormModal';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';

export function UserDetailPage() {
  const { id } = useParams();
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { current, loading } = useAppSelector((s) => s.users);
  const actor = useAppSelector((s) => s.auth.user);
  const [editOpen, setEditOpen] = useState(false);

  useEffect(() => {
    if (!id) return;
    dispatch(fetchUserById(id)).then((a) => {
      if (fetchUserById.rejected.match(a)) {
        toast.error(String(a.payload ?? 'Not found'));
        navigate('/users');
      }
    });
    return () => {
      dispatch(clearCurrent());
    };
  }, [dispatch, id, navigate]);

  if (loading && !current) {
    return (
      <div className="mx-auto max-w-2xl space-y-4">
        <Skeleton className="h-10 w-48" />
        <Skeleton className="h-48 w-full" />
      </div>
    );
  }

  if (!current) return null;

  const canEdit =
    actor?.role === ROLES.Admin ||
    (actor?.role === ROLES.Manager && current.role !== ROLES.Admin);

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <Button variant="ghost" className="mb-2 px-0" onClick={() => navigate(-1)}>
            ← Back
          </Button>
          <h1 className="text-3xl font-bold tracking-tight">{current.name}</h1>
          <p className="text-muted-foreground">{current.email}</p>
        </div>
        <div className="flex gap-2">
          <Badge variant="outline">{current.role}</Badge>
          <Badge variant={current.status === 'active' ? 'success' : 'muted'}>{current.status}</Badge>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Audit</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2 text-sm text-muted-foreground">
          <p title={current.createdAt}>{formatByLine('Created by', current.createdBy, current.createdAt)}</p>
          <p title={current.updatedAt}>{formatByLine('Last updated by', current.updatedBy, current.updatedAt)}</p>
          <p title={current.lastLoginAt ?? ''}>
            Last login {current.lastLoginAt ? new Date(current.lastLoginAt).toLocaleString() : 'Never'}
          </p>
        </CardContent>
      </Card>

      {canEdit && (
        <Button onClick={() => setEditOpen(true)}>Edit user</Button>
      )}

      <UserFormModal
        open={editOpen}
        onOpenChange={setEditOpen}
        mode="edit"
        user={current}
        onSaved={() => id && dispatch(fetchUserById(id))}
      />
    </div>
  );
}
