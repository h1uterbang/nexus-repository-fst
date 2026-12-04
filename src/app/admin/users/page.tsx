'use client';

import React from 'react';
import { useTranslation } from 'react-i18next';
import { Badge, Button, Card, ErrorState, Skeleton } from '@/components/ui';
import { RequireAdmin, useAuth } from '@/features/auth';
import { statsService } from '@/features/dashboard/statsService';
import type { Profile, UserRole } from '@/types';

export default function AdminUsersPage() {
  const { t } = useTranslation();
  const { user } = useAuth();
  const [users, setUsers] = React.useState<Profile[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState(false);

  const loadUsers = React.useCallback(async () => {
    setLoading(true);
    setError(false);
    try {
      const list = await statsService.listUsers();
      setUsers(list);
    } catch {
      setError(true);
    } finally {
      setLoading(false);
    }
  }, []);

  React.useEffect(() => {
    void loadUsers();
  }, [loadUsers]);

  const adminCount = users.filter((u) => u.role === 'admin').length;

  const handleToggleRole = async (target: Profile) => {
    const nextRole: UserRole = target.role === 'admin' ? 'user' : 'admin';
    if (target.id === user?.id && target.role === 'admin' && adminCount <= 1) {
      return;
    }
    await statsService.updateUserRole(target.id, nextRole);
    setUsers((prev) =>
      prev.map((u) => (u.id === target.id ? { ...u, role: nextRole } : u))
    );
  };

  return (
    <RequireAdmin>
      <div className="container">
        <h1>{t('pages.adminUsersTitle')}</h1>
        {loading ? (
          <Skeleton height="12rem" />
        ) : error ? (
          <ErrorState
            title={t('auth.errors.network')}
            retryLabel={t('common.retry')}
            onRetry={loadUsers}
          />
        ) : (
          <div style={{ display: 'grid', gap: 'var(--space-3)' }}>
            {users.map((u) => {
              const isLastSelfAdmin =
                u.id === user?.id && u.role === 'admin' && adminCount <= 1;
              return (
                <Card key={u.id}>
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      gap: 'var(--space-4)',
                      flexWrap: 'wrap',
                    }}
                  >
                    <div>
                      <strong>{u.full_name || 'Pengguna'}</strong>
                      <div style={{ marginTop: 'var(--space-1)' }}>
                        <Badge variant={u.role === 'admin' ? 'primary' : 'default'}>
                          {t(`role.${u.role}`)}
                        </Badge>
                      </div>
                    </div>
                    <Button
                      variant="secondary"
                      size="sm"
                      disabled={isLastSelfAdmin}
                      onClick={() => handleToggleRole(u)}
                    >
                      {t('admin.toggleRole')}
                    </Button>
                  </div>
                </Card>
              );
            })}
          </div>
        )}
      </div>
    </RequireAdmin>
  );
}
