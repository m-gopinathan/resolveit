import { useAuth } from '../../hooks/useAuth';
import { Badge, Button, Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../components/common';

export function ProfilePage() {
  const { user, logout } = useAuth();

  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <h2 className="text-xl font-semibold text-slate-900">Profile</h2>
        <p className="mt-1 text-sm text-slate-500">Your ResolveIT account details and session.</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Account Information</CardTitle>
          <CardDescription>Authenticated user details from your current session.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <p className="text-xs font-medium uppercase tracking-wider text-slate-500">Name</p>
              <p className="mt-1 text-sm font-medium text-slate-900">{user?.name}</p>
            </div>
            <div>
              <p className="text-xs font-medium uppercase tracking-wider text-slate-500">Email</p>
              <p className="mt-1 text-sm font-medium text-slate-900">{user?.email}</p>
            </div>
            <div>
              <p className="text-xs font-medium uppercase tracking-wider text-slate-500">Role</p>
              <div className="mt-1">
                <Badge variant="primary" className="capitalize">
                  {user?.role}
                </Badge>
              </div>
            </div>
          </div>

          <div className="border-t border-slate-200 pt-4">
            <Button variant="secondary" onClick={logout}>
              Sign out
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
