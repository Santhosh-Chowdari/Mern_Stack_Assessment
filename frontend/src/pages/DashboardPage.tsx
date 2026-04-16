import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Shield, UserCircle, Users } from 'lucide-react';
import { useAppDispatch, useAppSelector } from '@/app/hooks';
import { fetchUserStats } from '@/features/users/userSlice';
import { ROLES } from '@/utils/constants';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';

export function DashboardPage() {
  const dispatch = useAppDispatch();
  const user = useAppSelector((s) => s.auth.user);
  const stats = useAppSelector((s) => s.users.stats);
  const role = user?.role;
  const canSeeStats = role === ROLES.Admin || role === ROLES.Manager;

  useEffect(() => {
    if (canSeeStats) dispatch(fetchUserStats());
  }, [canSeeStats, dispatch]);

  return (
    <div className="mx-auto max-w-5xl space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
        <p className="text-muted-foreground">Role-aware overview for your workspace.</p>
      </div>

      {canSeeStats && (
        <div className="grid gap-4 md:grid-cols-3">
          <Card className="border-primary/20 transition hover:-translate-y-0.5">
            <CardHeader>
              <CardTitle className="text-base">Total users</CardTitle>
            </CardHeader>
            <CardContent className="text-3xl font-semibold">{stats ? stats.totalUsers : <Skeleton className="h-8 w-20" />}</CardContent>
          </Card>
          <Card className="transition hover:-translate-y-0.5">
            <CardHeader>
              <CardTitle className="text-base">Active users</CardTitle>
            </CardHeader>
            <CardContent className="text-3xl font-semibold">{stats ? stats.activeUsers : <Skeleton className="h-8 w-20" />}</CardContent>
          </Card>
          <Card className="transition hover:-translate-y-0.5">
            <CardHeader>
              <CardTitle className="text-base">Role distribution</CardTitle>
            </CardHeader>
            <CardContent className="space-y-1 text-sm">
              {stats ? (
                stats.roleDistribution.map((item) => (
                  <div key={item.role} className="flex items-center justify-between">
                    <span>{item.role}</span>
                    <span className="font-medium">{item.count}</span>
                  </div>
                ))
              ) : (
                <Skeleton className="h-12 w-full" />
              )}
            </CardContent>
          </Card>
        </div>
      )}

      <div className="grid gap-4 md:grid-cols-3">
        <Card className="border-primary/20 transition hover:-translate-y-0.5">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <Shield className="h-5 w-5 text-primary" />
              Your role
            </CardTitle>
            <CardDescription>Permissions are enforced on the server.</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-semibold">{role}</div>
            <p className="mt-2 text-sm text-muted-foreground">{user?.email}</p>
          </CardContent>
        </Card>

        {(role === ROLES.Admin || role === ROLES.Manager) && (
          <Card className="transition hover:-translate-y-0.5">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-lg">
                <Users className="h-5 w-5" />
                Directory
              </CardTitle>
              <CardDescription>Search, filter, and manage users.</CardDescription>
            </CardHeader>
            <CardContent>
              <Button asChild>
                <Link to="/users">Open user list</Link>
              </Button>
            </CardContent>
          </Card>
        )}

        <Card className="transition hover:-translate-y-0.5">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <UserCircle className="h-5 w-5" />
              Profile
            </CardTitle>
            <CardDescription>View audit metadata and update your account.</CardDescription>
          </CardHeader>
          <CardContent>
            <Button variant="secondary" asChild>
              <Link to="/profile">Go to profile</Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
