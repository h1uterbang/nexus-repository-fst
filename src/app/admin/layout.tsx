import { redirect } from 'next/navigation';
import { current, database } from '@/lib/server/db';

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const db = await database();
  const user = await current(db);

  if (!user) {
    redirect('/login?next=/admin/moderasi');
  }
  if (user.role !== 'admin') {
    redirect('/documents');
  }

  return <>{children}</>;
}
