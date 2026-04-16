import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpDown, Plus, Search, UserX } from 'lucide-react';
import { toast } from 'sonner';
import { useAppDispatch, useAppSelector } from '@/app/hooks';
import { fetchUsers, updateUser } from '@/features/users/userSlice';
import type { User } from '@/types/user';
import { ROLES } from '@/utils/constants';
import { UserFormModal } from '@/components/UserFormModal';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';

export function UsersPage() {
  const dispatch = useAppDispatch();
  const { list, loading, error } = useAppSelector((s) => s.users);
  const actor = useAppSelector((s) => s.auth.user);
  const role = actor?.role;
  const [page, setPage] = useState(1);
  const [filters, setFilters] = useState({ search: '', role: '', status: '' as '' | 'active' | 'inactive' });
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [sortBy, setSortBy] = useState<'name' | 'email'>('name');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('asc');
  const [createOpen, setCreateOpen] = useState(false);
  const [editUser, setEditUser] = useState<User | null>(null);
  const [pendingStatusUser, setPendingStatusUser] = useState<User | null>(null);

  useEffect(() => {
    const timer = window.setTimeout(() => setDebouncedSearch(filters.search), 300);
    return () => window.clearTimeout(timer);
  }, [filters.search]);

  useEffect(() => {
    dispatch(fetchUsers({ page, limit: 10, search: debouncedSearch, role: filters.role, status: filters.status })).then((a) => {
      if (fetchUsers.rejected.match(a)) toast.error(String(a.payload ?? 'Failed to load users'));
    });
  }, [debouncedSearch, dispatch, filters.role, filters.status, page]);

  const sortedItems = useMemo(() => {
    const items = [...(list?.items ?? [])];
    items.sort((a, b) => {
      const aValue = a[sortBy].toLowerCase();
      const bValue = b[sortBy].toLowerCase();
      const compare = aValue.localeCompare(bValue);
      return sortDir === 'asc' ? compare : -compare;
    });
    return items;
  }, [list?.items, sortBy, sortDir]);

  const isAdmin = role === ROLES.Admin;
  const canManageUser = (u: User) => role === ROLES.Admin || (role === ROLES.Manager && u.role !== ROLES.Admin);
  const pages = list?.pages ?? 1;
  const pageButtons = Array.from({ length: pages }, (_, i) => i + 1).slice(Math.max(0, page - 3), page + 2);

  const initials = (name: string) =>
    name
      .split(' ')
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() ?? '')
      .join('');

  const toggleSort = (field: 'name' | 'email') => {
    if (sortBy === field) {
      setSortDir((v) => (v === 'asc' ? 'desc' : 'asc'));
      return;
    }
    setSortBy(field);
    setSortDir('asc');
  };

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Users</h1>
          <p className="text-muted-foreground">Search, filter, and maintain your organization directory.</p>
        </div>
        {isAdmin && (
          <Button onClick={() => setCreateOpen(true)} className="gap-2 self-start">
            <Plus className="h-4 w-4" />
            New user
          </Button>
        )}
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base font-medium">Filters</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col gap-3 md:flex-row md:flex-wrap md:items-end">
            <div className="relative min-w-[200px] flex-1">
              <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                name="search"
                value={filters.search}
                onChange={(e) => {
                  setPage(1);
                  setFilters((prev) => ({ ...prev, search: e.target.value }));
                }}
                placeholder="Name or email"
                className="pl-9"
              />
            </div>
            <select
              value={filters.role}
              onChange={(e) => {
                setPage(1);
                setFilters((prev) => ({ ...prev, role: e.target.value }));
              }}
              className="h-10 rounded-md border border-input bg-background px-3 text-sm md:w-40"
            >
              <option value="">All roles</option>
              <option value="Admin">Admin</option>
              <option value="Manager">Manager</option>
              <option value="User">User</option>
            </select>
            <select
              value={filters.status}
              onChange={(e) => {
                setPage(1);
                setFilters((prev) => ({ ...prev, status: e.target.value as '' | 'active' | 'inactive' }));
              }}
              className="h-10 rounded-md border border-input bg-background px-3 text-sm md:w-40"
            >
              <option value="">All statuses</option>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </select>
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                setPage(1);
                setFilters({ search: '', role: '', status: '' });
              }}
            >
              Reset
            </Button>
          </div>
        </CardContent>
      </Card>

      {error && <p className="rounded-md border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive">{error}</p>}

      <Card>
        <CardContent className="p-0">
          {loading && !list ? (
            <div className="space-y-2 p-6">
              {Array.from({ length: 6 }).map((_, i) => (
                <Skeleton key={i} className="h-10 w-full" />
              ))}
            </div>
          ) : (
            <Table>
              <TableHeader className="sticky top-0 z-10 bg-background">
                <TableRow>
                  <TableHead>
                    <button className="inline-flex items-center gap-1" onClick={() => toggleSort('name')}>
                      Name <ArrowUpDown className="h-3 w-3" />
                    </button>
                  </TableHead>
                  <TableHead>
                    <button className="inline-flex items-center gap-1" onClick={() => toggleSort('email')}>
                      Email <ArrowUpDown className="h-3 w-3" />
                    </button>
                  </TableHead>
                  <TableHead>Role</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {sortedItems.map((u) => (
                  <TableRow key={u._id}>
                    <TableCell className="font-medium">
                      <div className="flex items-center gap-2">
                        <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/15 text-xs font-semibold text-primary">
                          {initials(u.name)}
                        </div>
                        <Link to={`/users/${u._id}`} className="text-primary hover:underline">
                          {u.name}
                        </Link>
                      </div>
                    </TableCell>
                    <TableCell>{u.email}</TableCell>
                    <TableCell>{u.role}</TableCell>
                    <TableCell>
                      <Badge variant={u.status === 'active' ? 'success' : 'muted'}>{u.status}</Badge>
                    </TableCell>
                    <TableCell className="text-right space-x-2">
                      <Button variant="outline" size="sm" disabled={!canManageUser(u)} onClick={() => setEditUser(u)}>
                        Edit
                      </Button>
                      {canManageUser(u) && (
                        <Button
                          variant={u.status === 'active' ? 'destructive' : 'secondary'}
                          size="sm"
                          onClick={() => setPendingStatusUser(u)}
                        >
                          {u.status === 'active' ? 'Set inactive' : 'Set active'}
                        </Button>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
                {!loading && sortedItems.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={5} className="py-10 text-center">
                      <div className="mx-auto flex max-w-sm flex-col items-center gap-2 text-muted-foreground">
                        <UserX className="h-8 w-8" />
                        <p className="font-medium text-foreground">No users found</p>
                        <p className="text-sm">Try changing search or filters.</p>
                      </div>
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      {list && (
        <div className="flex items-center justify-between text-sm text-muted-foreground">
          <div>
            Page {list.page} of {list.pages} · {list.total} users
          </div>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>
              Previous
            </Button>
            {pageButtons.map((p) => (
              <Button key={p} variant={p === page ? 'default' : 'outline'} size="sm" onClick={() => setPage(p)}>
                {p}
              </Button>
            ))}
            <Button
              variant="outline"
              size="sm"
              disabled={page >= pages}
              onClick={() => setPage((p) => p + 1)}
            >
              Next
            </Button>
          </div>
        </div>
      )}

      <UserFormModal
        open={createOpen}
        onOpenChange={setCreateOpen}
        mode="create"
        onSaved={() => dispatch(fetchUsers({ page, limit: 10, search: debouncedSearch, role: filters.role, status: filters.status }))}
      />
      <UserFormModal
        open={Boolean(editUser)}
        onOpenChange={(o) => !o && setEditUser(null)}
        mode="edit"
        user={editUser ?? undefined}
        onSaved={() => dispatch(fetchUsers({ page, limit: 10, search: debouncedSearch, role: filters.role, status: filters.status }))}
      />
      <Dialog open={Boolean(pendingStatusUser)} onOpenChange={(open) => !open && setPendingStatusUser(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Confirm status change</DialogTitle>
          </DialogHeader>
          <p className="text-sm text-muted-foreground">
            {pendingStatusUser?.status === 'active'
              ? `Set ${pendingStatusUser?.email} as inactive? They will not be able to log in.`
              : `Reactivate ${pendingStatusUser?.email}? They will regain account access.`}
          </p>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setPendingStatusUser(null)}>
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={async () => {
                if (!pendingStatusUser) return;
                const status = pendingStatusUser.status === 'active' ? 'inactive' : 'active';
                const res = await dispatch(updateUser({ id: pendingStatusUser._id, body: { status } }));
                if (updateUser.fulfilled.match(res)) toast.success(`User set to ${status}`);
                else toast.error(String(res.payload ?? 'Status update failed'));
                setPendingStatusUser(null);
                dispatch(fetchUsers({ page, limit: 10, search: debouncedSearch, role: filters.role, status: filters.status }));
              }}
            >
              Confirm
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
