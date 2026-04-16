import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { LayoutDashboard, LogOut, Users, UserCircle } from 'lucide-react';
import { useAppDispatch, useAppSelector } from '@/app/hooks';
import { logoutSession } from '@/features/auth/authSlice';
import { cn } from '@/lib/utils';
import { ROLES } from '@/utils/constants';
import { ThemeToggle } from '@/components/theme-toggle';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { ScrollArea } from '@/components/ui/scroll-area';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

const navClass = ({ isActive }: { isActive: boolean }) =>
  cn(
    'flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition-colors',
    isActive ? 'bg-primary/15 text-primary' : 'text-muted-foreground hover:bg-muted hover:text-foreground',
  );

export function AppLayout() {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const user = useAppSelector((s) => s.auth.user);

  const canManageUsers = user?.role === ROLES.Admin || user?.role === ROLES.Manager;

  return (
    <div className="flex min-h-screen bg-gradient-to-br from-background via-background to-accent/40">
      <aside className="hidden w-64 flex-col border-r bg-card/80 p-4 backdrop-blur md:flex">
        <div className="mb-6 px-2">
          <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Purple Merit</div>
          <div className="text-lg font-bold">User Management</div>
        </div>
        <ScrollArea className="flex-1 pr-2">
          <nav className="flex flex-col gap-1">
            <NavLink to="/" className={navClass} end>
              <LayoutDashboard className="h-4 w-4" />
              Dashboard
            </NavLink>
            {canManageUsers && (
              <NavLink to="/users" className={navClass}>
                <Users className="h-4 w-4" />
                Users
              </NavLink>
            )}
            <NavLink to="/profile" className={navClass}>
              <UserCircle className="h-4 w-4" />
              Profile
            </NavLink>
          </nav>
        </ScrollArea>
        <Separator className="my-4" />
        <div className="text-xs text-muted-foreground">
          Signed in as <span className="font-medium text-foreground">{user?.name}</span>
        </div>
      </aside>

      <div className="flex min-h-screen flex-1 flex-col">
        <header className="flex flex-col gap-3 border-b bg-card/70 px-4 py-3 backdrop-blur md:flex-row md:items-center md:justify-between md:px-8">
          <div className="flex flex-wrap items-center gap-2 md:hidden">
            <NavLink
              to="/"
              className={({ isActive }) =>
                cn('rounded-md px-2 py-1 text-xs font-medium', isActive ? 'bg-primary/15 text-primary' : 'text-muted-foreground')
              }
              end
            >
              Home
            </NavLink>
            {canManageUsers && (
              <NavLink
                to="/users"
                className={({ isActive }) =>
                  cn('rounded-md px-2 py-1 text-xs font-medium', isActive ? 'bg-primary/15 text-primary' : 'text-muted-foreground')
                }
              >
                Users
              </NavLink>
            )}
            <NavLink
              to="/profile"
              className={({ isActive }) =>
                cn('rounded-md px-2 py-1 text-xs font-medium', isActive ? 'bg-primary/15 text-primary' : 'text-muted-foreground')
              }
            >
              Profile
            </NavLink>
          </div>
          <div className="hidden md:block" />
          <div className="ml-auto flex items-center gap-2">
            <ThemeToggle />
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" size="sm" className="gap-2">
                  <UserCircle className="h-4 w-4" />
                  Account
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-48">
                <DropdownMenuItem onClick={() => navigate('/profile')}>Profile</DropdownMenuItem>
                {canManageUsers && <DropdownMenuItem onClick={() => navigate('/users')}>Users</DropdownMenuItem>}
                <DropdownMenuItem
                  onClick={async () => {
                    await dispatch(logoutSession());
                    navigate('/login', { replace: true });
                  }}
                >
                  <LogOut className="mr-2 h-4 w-4" />
                  Log out
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </header>
        <main className="flex-1 p-4 animate-fade-in md:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
