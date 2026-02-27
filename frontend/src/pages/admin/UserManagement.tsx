import { useEffect, useState, useCallback } from 'react';
import { Search, Filter, Trash2, Edit3, CreditCard, Shield } from 'lucide-react';
import {
  getAdminUsers,
  getAdminUser,
  updateAdminUser,
  deleteAdminUser,
  adjustUserCredits,
  ApiError,
} from '../../lib/api';
import { formatDateForUi } from '../../lib/dateTime';
import type { AdminUser, UserDetailResponse } from '../../lib/api';
import LoadingState from '../../components/LoadingState';
import ErrorApology from '../../components/ErrorApology';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '../../components/ui/dialog';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { Label } from '../../components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../../components/ui/select';

interface UserModalProps {
  user: AdminUser | null;
  open: boolean;
  onClose: () => void;
  onUpdate: () => void;
}

function UserModal({ user, open, onClose, onUpdate }: UserModalProps) {
  const [details, setDetails] = useState<UserDetailResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [creditAmount, setCreditAmount] = useState('');
  const [creditReason, setCreditReason] = useState('');

  useEffect(() => {
    if (user && open) {
      setLoading(true);
      getAdminUser(user.id)
        .then(setDetails)
        .finally(() => setLoading(false));
    }
  }, [user, open]);

  const handleUpdatePlan = async (plan: string) => {
    if (!user) return;
    setSaving(true);
    try {
      await updateAdminUser(user.id, { plan: plan as 'free' | 'starter' | 'unlimited' });
      onUpdate();
    } finally {
      setSaving(false);
    }
  };

  const handleToggleAdmin = async () => {
    if (!user) return;
    setSaving(true);
    try {
      await updateAdminUser(user.id, { is_admin: !user.is_admin });
      onUpdate();
    } finally {
      setSaving(false);
    }
  };

  const handleAddCredits = async () => {
    if (!user || !creditAmount || !creditReason) return;
    const amount = Number.parseInt(creditAmount, 10);
    if (Number.isNaN(amount)) return;

    setSaving(true);
    try {
      await adjustUserCredits(user.id, amount, creditReason);
      setCreditAmount('');
      setCreditReason('');
      onUpdate();
    } finally {
      setSaving(false);
    }
  };

  if (!user) return null;
  const userIsAdmin = Boolean(user.is_admin);
  const hasUnlimited = user.plan === 'unlimited';

  return (
    <Dialog
      open={open}
      onOpenChange={(nextOpen) => {
        if (!nextOpen) onClose();
      }}
    >
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto border border-blueprint-navy/35 bg-paper-cream text-ink-black shadow-[0_20px_48px_rgba(26,26,46,0.28)]">
        <DialogHeader className="border-b border-blueprint-navy/20 pb-3">
          <DialogTitle className="font-serif text-xl text-ink-black">User Details</DialogTitle>
          <DialogDescription className="text-pencil-gray">Manage user account and credits</DialogDescription>
        </DialogHeader>

        {loading ? (
          <LoadingState message="Loading user details..." />
        ) : (
          <div className="space-y-6">
            <div className="grid grid-cols-2 gap-4">
              <div className="rounded-sm border border-blueprint-navy/15 bg-white p-3">
                <Label className="font-mono text-[10px] uppercase tracking-[0.12em] text-blueprint-navy">Email</Label>
                <p className="mt-1 font-sans text-sm text-ink-black">{user.email}</p>
              </div>
              <div className="rounded-sm border border-blueprint-navy/15 bg-white p-3">
                <Label className="font-mono text-[10px] uppercase tracking-[0.12em] text-blueprint-navy">ID</Label>
                <p className="mt-1 font-mono text-xs text-pencil-gray">{user.id.slice(0, 16)}...</p>
              </div>
              <div className="rounded-sm border border-blueprint-navy/15 bg-white p-3">
                <Label className="font-mono text-[10px] uppercase tracking-[0.12em] text-blueprint-navy">Current Credits</Label>
                <p className="mt-1 font-serif text-2xl font-semibold text-ink-black">{hasUnlimited ? '∞' : user.credits}</p>
              </div>
              <div className="rounded-sm border border-blueprint-navy/15 bg-white p-3">
                <Label className="font-mono text-[10px] uppercase tracking-[0.12em] text-blueprint-navy">Plan</Label>
                <Select value={user.plan} onValueChange={handleUpdatePlan} disabled={saving}>
                  <SelectTrigger className="mt-1 w-full border-pencil-gray/45 bg-paper-aged text-ink-black">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="border-pencil-gray/40 bg-paper-cream text-ink-black">
                    <SelectItem value="free">Free</SelectItem>
                    <SelectItem value="starter">Starter</SelectItem>
                    <SelectItem value="unlimited">Unlimited</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="border-t border-ink-black/10 pt-4">
              <h4 className="font-serif text-lg mb-4 text-ink-black">Adjust Credits</h4>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label className="font-mono text-[10px] uppercase tracking-[0.12em] text-blueprint-navy">Amount (+/-)</Label>
                  <Input
                    type="number"
                    value={creditAmount}
                    onChange={(e) => setCreditAmount(e.target.value)}
                    placeholder="e.g., 10 or -5"
                    className="mt-1 border-pencil-gray/45 bg-white text-ink-black placeholder:text-pencil-gray/70"
                  />
                </div>
                <div>
                  <Label className="font-mono text-[10px] uppercase tracking-[0.12em] text-blueprint-navy">Reason</Label>
                  <Input
                    value={creditReason}
                    onChange={(e) => setCreditReason(e.target.value)}
                    placeholder="Why are you adjusting credits?"
                    className="mt-1 border-pencil-gray/45 bg-white text-ink-black placeholder:text-pencil-gray/70"
                  />
                </div>
              </div>
              <Button onClick={handleAddCredits} disabled={!creditAmount || !creditReason || saving} className="mt-4">
                <CreditCard className="w-4 h-4 mr-2" />
                Apply Credit Adjustment
              </Button>
            </div>

            <div className="border-t border-ink-black/10 pt-4">
              <h4 className="font-serif text-lg mb-4 text-ink-black">Admin Status</h4>
              <Button
                onClick={handleToggleAdmin}
                disabled={saving}
                variant={userIsAdmin ? 'destructive' : 'default'}
              >
                <Shield className="w-4 h-4 mr-2" />
                {userIsAdmin ? 'Remove Admin Access' : 'Grant Admin Access'}
              </Button>
            </div>

            {details && details.transactions.length > 0 && (
              <div className="border-t border-ink-black/10 pt-4">
                <h4 className="font-serif text-lg mb-4">Recent Transactions</h4>
                <div className="space-y-2 max-h-48 overflow-y-auto">
                  {details.transactions.slice(0, 10).map((tx) => (
                    <div key={tx.id} className="flex items-center justify-between rounded-sm border border-blueprint-navy/10 bg-white p-2 text-sm">
                      <span className={tx.amount > 0 ? 'text-forest-green' : 'text-stamp-red'}>
                        {tx.amount > 0 ? '+' : ''}{tx.amount}
                      </span>
                      <span className="text-pencil-gray">{tx.type}</span>
                      <span className="text-pencil-gray text-xs">{formatDateForUi(tx.created_at)}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}

export default function UserManagement() {
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [pagination, setPagination] = useState({ page: 1, limit: 25, total: 0, totalPages: 1 });
  const [search, setSearch] = useState('');
  const [planFilter, setPlanFilter] = useState<string>('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedUser, setSelectedUser] = useState<AdminUser | null>(null);
  const [modalOpen, setModalOpen] = useState(false);

  const loadUsers = useCallback(async () => {
    try {
      setLoading(true);
      const data = await getAdminUsers({
        page: pagination.page,
        limit: pagination.limit,
        search: search || undefined,
        plan: planFilter === 'all' ? undefined : planFilter,
      });
      setUsers(data.users);
      setPagination(data.pagination);
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message);
      } else {
        setError('Failed to load users');
      }
    } finally {
      setLoading(false);
    }
  }, [pagination.page, pagination.limit, search, planFilter]);

  useEffect(() => {
    void loadUsers();
  }, [loadUsers]);

  const handleDeleteUser = async (userId: string) => {
    if (!confirm('Are you sure you want to delete this user? This action cannot be undone.')) return;
    try {
      await deleteAdminUser(userId);
      void loadUsers();
    } catch {
      alert('Failed to delete user');
    }
  };

  const getPlanBadgeClass = (plan: string) => {
    switch (plan) {
      case 'unlimited':
        return 'bg-blueprint-navy text-paper-cream';
      case 'starter':
        return 'bg-gold/20 text-ink-black';
      default:
        return 'bg-paper-cream text-ink-muted border border-ink-black/20';
    }
  };

  if (loading && users.length === 0) {
    return <LoadingState message="Loading users..." />;
  }

  if (error) {
    return <ErrorApology title="Failed to load users" message={error} onRetry={loadUsers} />;
  }

  return (
    <div className="p-6 lg:p-8">
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-2">
          <div className="w-2 h-2 bg-blueprint-navy" />
          <span className="font-mono text-[10px] font-bold text-blueprint-navy uppercase tracking-[0.2em]">User Management</span>
        </div>
        <h1 className="font-serif text-3xl lg:text-4xl font-semibold text-ink-black">Users</h1>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-4 mb-6">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-ink-muted" />
          <Input
            placeholder="Search by email or name..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-10"
          />
        </div>
        <Select value={planFilter} onValueChange={setPlanFilter}>
          <SelectTrigger className="w-[180px]">
            <Filter className="w-4 h-4 mr-2" />
            <SelectValue placeholder="Filter by plan" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Plans</SelectItem>
            <SelectItem value="free">Free</SelectItem>
            <SelectItem value="starter">Starter</SelectItem>
            <SelectItem value="unlimited">Unlimited</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Users Table */}
      <div className="bg-paper-surface border border-ink-black/10 overflow-x-auto">
        <table className="w-full">
          <thead className="bg-paper-aged border-b border-ink-black/10">
            <tr>
              <th className="text-left p-4 font-mono text-[10px] uppercase text-ink-muted">User</th>
              <th className="text-left p-4 font-mono text-[10px] uppercase text-ink-muted">Plan</th>
              <th className="text-left p-4 font-mono text-[10px] uppercase text-ink-muted">Credits</th>
              <th className="text-left p-4 font-mono text-[10px] uppercase text-ink-muted">Joined</th>
              <th className="text-left p-4 font-mono text-[10px] uppercase text-ink-muted">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-ink-black/5">
            {users.map((user) => (
              <tr key={user.id} className="hover:bg-paper-cream/50">
                <td className="p-4">
                  <div>
                    <p className="font-sans font-medium text-ink-black">{user.email}</p>
                    {user.name && <p className="font-sans text-sm text-ink-muted">{user.name}</p>}
                    {Boolean(user.is_admin) && (
                      <span className="inline-flex items-center gap-1 font-mono text-[10px] text-stamp-red mt-1">
                        <Shield className="w-3 h-3" /> Admin
                      </span>
                    )}
                  </div>
                </td>
                <td className="p-4">
                  <span className={`inline-block px-2 py-1 font-mono text-[10px] uppercase ${getPlanBadgeClass(user.plan)}`}>
                    {user.plan}
                  </span>
                </td>
                <td className="p-4 font-mono text-sm">{user.plan === 'unlimited' ? '∞' : user.credits}</td>
                <td className="p-4 font-sans text-sm text-ink-muted">
                  {formatDateForUi(user.created_at)}
                </td>
                <td className="p-4">
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => {
                        setSelectedUser(user);
                        setModalOpen(true);
                      }}
                      aria-label={`Edit user ${user.email}`}
                      className="p-2 hover:bg-blueprint-navy/10 text-ink-muted hover:text-blueprint-navy transition-colors"
                    >
                      <Edit3 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleDeleteUser(user.id)}
                      aria-label={`Delete user ${user.email}`}
                      className="p-2 hover:bg-stamp-red/10 text-ink-muted hover:text-stamp-red transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      <div className="flex items-center justify-between mt-6">
        <p className="font-sans text-sm text-ink-muted">
          Showing {users.length} of {pagination.total} users
        </p>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            disabled={pagination.page <= 1}
            onClick={() => setPagination((p) => ({ ...p, page: p.page - 1 }))}
          >
            Previous
          </Button>
          <span className="font-mono text-sm px-4">
            Page {pagination.page} of {pagination.totalPages}
          </span>
          <Button
            variant="outline"
            disabled={pagination.page >= pagination.totalPages}
            onClick={() => setPagination((p) => ({ ...p, page: p.page + 1 }))}
          >
            Next
          </Button>
        </div>
      </div>

      <UserModal
        user={selectedUser}
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        onUpdate={loadUsers}
      />
    </div>
  );
}
