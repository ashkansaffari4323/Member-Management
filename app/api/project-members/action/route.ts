import { NextRequest, NextResponse } from 'next/server';
import { aps, cfg, paths } from '../../../../lib/auth';

type ActionRow = {
  ok: boolean;
  action: string;
  projectId: string;
  userId: string;
  errorType?: string;
  error?: string;
};

const strings = (value: unknown): string[] =>
  Array.isArray(value)
    ? value.map((item) => String(item)).filter(Boolean)
    : [];

const wait = (milliseconds: number) =>
  new Promise<void>((resolve) => setTimeout(resolve, milliseconds));

async function callAps(
  method: string,
  path: string,
  body?: unknown
): Promise<any> {
  if (cfg().dryRun) {
    return { dryRun: true, method, path, body };
  }

  let lastError: any;
  const delays = [0, 1800, 4000, 8000];

  for (const delay of delays) {
    if (delay > 0) await wait(delay);

    try {
      return await aps(path, {
        method,
        body: body === undefined ? undefined : JSON.stringify(body),
      });
    } catch (error: any) {
      lastError = error;
      if (error?.status !== 429) break;
    }
  }

  throw lastError;
}

export async function POST(request: NextRequest) {
  try {
    const data: any = await request.json();
    const actionType = String(data.type || '');
    const projectIds: string[] = strings(data.projectIds);
    const userIds: string[] = strings(data.userIds);
    const rows: ActionRow[] = [];

    if (actionType === 'add-existing') {
      const email = String(data.email || '').trim();
      if (!email) throw new Error('Selected member has no email address.');
      if (projectIds.length === 0) throw new Error('Select at least one target project.');

      const user: Record<string, unknown> = { email };
      if (data.companyId) user.companyId = String(data.companyId);

      const roleIds = strings(data.roleIds);
      if (roleIds.length > 0) user.roleIds = roleIds;

      for (const projectId of projectIds) {
        try {
          await callAps('POST', paths.importUsers(projectId), {
            users: [user],
            suppressAdministrativeEmails: true,
          });

          rows.push({
            ok: true,
            action: actionType,
            projectId,
            userId: String(data.memberId || ''),
          });
        } catch (error: any) {
          rows.push({
            ok: false,
            action: actionType,
            projectId,
            userId: String(data.memberId || ''),
            errorType: error?.status === 429 ? 'quota-429' : 'error',
            error: String(error?.message || error).slice(0, 1000),
          });
        }
      }
    } else {
      if (!['company', 'role', 'delete'].includes(actionType)) {
        throw new Error('Unsupported action type.');
      }

      if (projectIds.length === 0) throw new Error('Select at least one project.');
      if (userIds.length === 0) throw new Error('Select at least one member.');

      for (const projectId of projectIds) {
        for (const userId of userIds) {
          const body =
            actionType === 'company'
              ? { companyId: String(data.companyId || '') }
              : { roleIds: strings(data.roleIds) };

          try {
            await callAps(
              actionType === 'delete' ? 'DELETE' : 'PATCH',
              `${paths.users(projectId)}/${userId}`,
              actionType === 'delete' ? undefined : body
            );

            rows.push({ ok: true, action: actionType, projectId, userId });
          } catch (error: any) {
            rows.push({
              ok: false,
              action: actionType,
              projectId,
              userId,
              errorType: error?.status === 429 ? 'quota-429' : 'error',
              error: String(error?.message || error).slice(0, 1000),
            });
          }
        }
      }
    }

    return NextResponse.json({
      type: actionType,
      successCount: rows.filter((row) => row.ok).length,
      skippedCount: 0,
      failedCount: rows.filter((row) => !row.ok).length,
      totalCount: rows.length,
      rowResults: rows,
    });
  } catch (error: any) {
    return NextResponse.json(
      { error: String(error?.message || error) },
      { status: 500 }
    );
  }
}
