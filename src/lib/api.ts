import { execute } from '@/app/actions/mongo';
import { AppError } from '@/types';
export async function call<T = void>(op: string, args: object): Promise<T> {
  const res = await execute(op, JSON.stringify(args));
  if ('error' in res) throw new AppError(res.error!);
  return JSON.parse(res.json);
}
