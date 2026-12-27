import React, { useCallback, useEffect, useState } from 'react';
import { CalendarDays, Loader2, Search, Users, X } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { useToast } from '@/components/ui/toast';
import { api, ApiError, errorMessage } from '@/lib/api';
import { formatExamDate } from '@/lib/dates';
import { formatPlanName } from '@/lib/subscriptions';
import { REFERRAL_LABELS, START_LABELS, StudyGoal, formatScore, goalLabel, type OnboardingStart } from '@/components/onboarding/onboarding';
import { ExamType, FRENCH_LEVELS, ROLE_LABELS, UserRole, japaneseTest, type JLPTLevel } from '@/lib/types';

interface AdminUser {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  planId: string;
  planStartedAt: string;
  planValidUntil?: string;
  targetExam: string;
  /** TCF_CANADA or TEF_CANADA; used when targetExam is FRENCH. */
  frenchTest?: string;
  xp: number;
  streakDays: number;
  createdAt: string;
  /** How they found Prepyo (youtube, instagram…), from onboarding; empty if not answered. */
  referralSource: string;
  /** The other onboarding answers; empty when not asked or not answered. */
  studyGoal?: StudyGoal | '';
  targetScore?: number | null;
  examDate?: string;
  jlptLevel?: JLPTLevel;
  natTest?: boolean;
  frenchLevel?: string;
  onboardingStart?: OnboardingStart | '';
  onboardingPlan?: string;
  onboarded?: boolean;
}

/**
 * What a learner answered at onboarding, as label and answer. Accounts from
 * before the Danfe onboarding (no onboardingStart) were given a goal of
 * "other" without being asked, so theirs is left out.
 */
export function onboardingAnswers(user: AdminUser): [string, string][] {
  if (!user.onboarded) return [];
  const exam = user.targetExam as ExamType;
  const asked = Boolean(user.onboardingStart);
  const answers: [string, string | undefined][] = [
    ['Level', exam === 'JLPT' ? japaneseTest(user) : exam === 'FRENCH' ? FRENCH_LEVELS.find(level => level.id === user.frenchLevel)?.label : undefined],
    ['Goal', user.studyGoal && (asked || user.studyGoal !== 'other') ? goalLabel(user.studyGoal) : undefined],
    ['Target', user.targetScore != null ? formatScore(exam, user.targetScore) : asked ? 'Not sure yet' : undefined],
    ['Exam date', user.examDate ? formatExamDate(user.examDate) : asked ? 'Not booked yet' : undefined],
    ['Plan picked', user.onboardingPlan ? formatPlanName(user.onboardingPlan) : undefined],
    ['Starts with', user.onboardingStart ? START_LABELS[user.onboardingStart] : undefined],
  ];
  return answers.filter((answer): answer is [string, string] => Boolean(answer[1]));
}

interface RoleCount {
  role: UserRole;
  plan: string;
  count: number;
}

interface UsersResponse {
  users: AdminUser[];
  countsByRole: RoleCount[];
  meta: { limit: number; offset: number; total: number; hasMore: boolean };
}

const PAGE_SIZE = 20;

/** The exams a user can be on; French is split by test ("FRENCH:TCF_CANADA"). */
const EXAM_OPTIONS: { value: string; label: string }[] = [
  { value: 'PTE', label: 'PTE' },
  { value: 'IELTS', label: 'IELTS' },
  { value: 'EPS_TOPIK', label: 'EPS-TOPIK' },
  { value: 'JLPT', label: 'JLPT' },
  { value: 'CDS', label: 'CDS' },
  { value: 'NCC', label: 'NCC' },
  { value: 'FRENCH:TCF_CANADA', label: 'TCF Canada' },
  { value: 'FRENCH:TEF_CANADA', label: 'TEF Canada' },
];

/** Signup windows, as the API's ?joined= takes them. */
const JOINED_OPTIONS: { value: string; label: string }[] = [
  { value: '', label: 'Any time' },
  { value: 'week', label: 'Last week' },
  { value: 'month', label: 'Last month' },
  { value: '3months', label: 'Last 3 months' },
];
// Abhyas (weekly) and Taiyari (pro) are retired: not offered, and their card shows only while someone is still on one.
const ROLES: UserRole[] = ['admin', 'suru', 'udaan'];

const ROLE_STYLES: Record<UserRole, string> = {
  admin: 'bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/25',
  suru: 'bg-muted text-muted-foreground border-border',
  abhyas: 'bg-sky-500/10 text-sky-600 dark:text-sky-400 border-sky-500/25',
  taiyari: 'bg-violet-500/10 text-violet-600 dark:text-violet-400 border-violet-500/25',
  udaan: 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/25',
};

export default function AdminUsersPanel() {
  const toast = useToast();

  const [users, setUsers] = useState<AdminUser[]>([]);
  const [counts, setCounts] = useState<RoleCount[]>([]);
  const [total, setTotal] = useState(0);
  const [offset, setOffset] = useState(0);
  const [search, setSearch] = useState('');
  const [query, setQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState<UserRole | ''>('');
  const [examFilter, setExamFilter] = useState('');
  const [joinedFilter, setJoinedFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [unavailable, setUnavailable] = useState(false);
  const [savingId, setSavingId] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ limit: String(PAGE_SIZE), offset: String(offset) });
      if (query) params.set('q', query);
      if (roleFilter) params.set('role', roleFilter);
      // The API takes the French test itself (TCF_CANADA) for French.
      if (examFilter) params.set('exam', examFilter.replace('FRENCH:', ''));
      if (joinedFilter) params.set('joined', joinedFilter);

      const data = await api.get<UsersResponse>(`/admin/users?${params}`);
      setUsers(data.users ?? []);
      setCounts(data.countsByRole ?? []);
      setTotal(data.meta?.total ?? 0);
      setError(null);
      setUnavailable(false);
    } catch (err) {
      // A 404 here is not a broken page: it is this build talking to an API
      // deployed before /admin/users existed. Say so, rather than showing the
      // API's own "No such endpoint".
      if (err instanceof ApiError && err.status === 404) {
        setUnavailable(true);
        setError(null);
      } else {
        setError(errorMessage(err));
      }
    } finally {
      setLoading(false);
    }
  }, [offset, query, roleFilter, examFilter, joinedFilter]);

  useEffect(() => {
    load();
  }, [load]);

  const changeRole = async (user: AdminUser, role: UserRole) => {
    if (role === user.role) return;

    setSavingId(user.id);
    try {
      const data = await api.patch<{ user: AdminUser }>(`/admin/users/${user.id}/role`, { role });
      setUsers(current => current.map(u => (u.id === user.id ? data.user : u)));
      toast.success('Role updated', `${data.user.name} is now ${ROLE_LABELS[data.user.role] ?? data.user.role}.`);
      load();
    } catch (err) {
      const message = errorMessage(err);
      toast.error('Could not change that role', message);
    } finally {
      setSavingId(null);
    }
  };

  // French options carry the test: "FRENCH:TCF_CANADA" or "FRENCH:TEF_CANADA".
  const changeExam = async (user: AdminUser, choice: string) => {
    const [targetExam, frenchTest] = choice.split(':') as [ExamType, string | undefined];
    if (targetExam === user.targetExam && (!frenchTest || frenchTest === user.frenchTest)) return;

    setSavingId(user.id);
    try {
      const data = await api.patch<{ user: AdminUser }>(`/admin/users/${user.id}/exam`, { targetExam, frenchTest });
      setUsers(current => current.map(u => (u.id === user.id ? data.user : u)));
      const examName = data.user.targetExam === 'FRENCH'
        ? (data.user.frenchTest === 'TEF_CANADA' ? 'TEF Canada' : 'TCF Canada')
        : data.user.targetExam;
      toast.success('Exam updated', `${data.user.name} is now preparing for ${examName}. Their target scores were cleared because the exam scales differ.`);
    } catch (err) {
      toast.error('Could not change that exam', errorMessage(err));
    } finally {
      setSavingId(null);
    }
  };

  const submitSearch = (event: React.FormEvent) => {
    event.preventDefault();
    setOffset(0);
    setQuery(search.trim());
  };

  const pickRole = (role: UserRole | '') => {
    setOffset(0);
    setRoleFilter(role);
  };

  const pickExam = (exam: string) => {
    setOffset(0);
    setExamFilter(exam);
  };

  const pickJoined = (joined: string) => {
    setOffset(0);
    setJoinedFilter(joined);
  };

  const filtered = Boolean(query || roleFilter || examFilter || joinedFilter);
  const clearFilters = () => {
    setOffset(0);
    setSearch('');
    setQuery('');
    setRoleFilter('');
    setExamFilter('');
    setJoinedFilter('');
  };

  if (unavailable) {
    return (
      <Card className="p-6 space-y-2">
        <CardTitle className="text-base">Users</CardTitle>
        <CardDescription className="text-xs">
          The API this page is talking to was deployed before the user directory existed, so there is nothing to
          list yet. Deploy the current backend and reload.
        </CardDescription>
      </Card>
    );
  }

  const totalUsers = counts.reduce((sum, entry) => sum + entry.count, 0);
  const from = total === 0 ? 0 : offset + 1;
  const to = Math.min(offset + PAGE_SIZE, total);

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        <button
          type="button"
          onClick={() => pickRole('')}
          aria-pressed={roleFilter === ''}
          className={`p-4 rounded-2xl border bg-card text-left transition-all ${
            roleFilter === '' ? 'border-primary ring-2 ring-primary/20' : 'border-border hover:border-primary/40'
          }`}
        >
          <div className="flex items-center justify-between text-xs font-semibold text-foreground/60">
            <span>All users</span>
            <Users className="w-4 h-4 text-primary" />
          </div>
          <div className="mt-2 font-display text-2xl font-bold text-foreground tabular-nums">{totalUsers.toLocaleString('en-US')}</div>
          <span className="text-xs text-foreground/50">every account</span>
        </button>

        {counts.filter(entry => ROLES.includes(entry.role) || entry.count > 0).map(entry => {
          const active = roleFilter === entry.role;
          return (
            <button
              key={entry.role}
              type="button"
              onClick={() => pickRole(entry.role)}
              aria-pressed={active}
              className={`p-4 rounded-2xl border bg-card text-left transition-all ${
                active ? 'border-primary ring-2 ring-primary/20' : 'border-border hover:border-primary/40'
              }`}
            >
              <div className="flex items-center justify-between text-xs font-semibold text-foreground/60">
                <span>{ROLE_LABELS[entry.role] ?? entry.role}</span>
                <span className={`h-2.5 w-2.5 rounded-full border ${ROLE_STYLES[entry.role] ?? ROLE_STYLES.suru}`} />
              </div>
              <div className="mt-2 font-display text-2xl font-bold text-foreground tabular-nums">{entry.count.toLocaleString('en-US')}</div>
              <span className="text-xs capitalize text-foreground/50">{entry.plan ?? 'access level'}</span>
            </button>
          );
        })}
      </div>

      <Card className="p-6 space-y-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="space-y-0.5">
            <CardTitle className="text-lg font-bold text-foreground">
              {roleFilter ? `${ROLE_LABELS[roleFilter] ?? roleFilter} users` : 'All users'}
            </CardTitle>
            <CardDescription className="text-sm text-foreground/60">
              Changing a tier grants that plan for its full length, starting today. Admin is an access level and
              leaves the plan alone.
            </CardDescription>
          </div>

          <form onSubmit={submitSearch} className="flex items-center gap-2">
            <div className="relative">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-foreground/50" />
              <Input
                value={search}
                onChange={e => setSearch(e.target.value)}
                placeholder="Search name or email"
                className="pl-9 w-64"
              />
            </div>
            <Button type="submit" size="sm" className="font-bold">
              Search
            </Button>
          </form>
        </div>

        <div className="flex flex-wrap items-center gap-3 rounded-xl bg-muted/50 p-2">
          <select
            aria-label="Filter by exam"
            value={examFilter}
            onChange={e => pickExam(e.target.value)}
            className={`h-9 rounded-lg border px-3 text-sm font-semibold ${
              examFilter ? 'border-primary bg-primary/10 text-primary' : 'border-input bg-card text-foreground'
            }`}
          >
            <option value="">All exams</option>
            {EXAM_OPTIONS.map(option => (
              <option key={option.value} value={option.value}>{option.label}</option>
            ))}
          </select>

          <div role="group" aria-label="Signed up" className="flex items-center gap-1 rounded-lg bg-card p-1 border border-input">
            <CalendarDays className="ml-1.5 mr-0.5 h-4 w-4 text-foreground/50" aria-hidden />
            {JOINED_OPTIONS.map(option => (
              <button
                key={option.value || 'any'}
                type="button"
                aria-pressed={joinedFilter === option.value}
                onClick={() => pickJoined(option.value)}
                className={`rounded-md px-3 py-1 text-xs font-semibold transition-colors ${
                  joinedFilter === option.value ? 'bg-primary text-primary-foreground' : 'text-foreground/70 hover:bg-muted'
                }`}
              >
                {option.label}
              </button>
            ))}
          </div>

          {filtered && (
            <button
              type="button"
              onClick={clearFilters}
              className="ml-auto inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-foreground/70 hover:bg-card hover:text-foreground"
            >
              <X className="h-3.5 w-3.5" /> Clear filters
            </button>
          )}
        </div>

        {error && (
          <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/25 text-sm font-medium text-rose-600 dark:text-rose-400">
            {error}
          </div>
        )}

        <div className="overflow-x-auto rounded-xl border border-border">
          <table className="w-full text-sm min-w-[960px]">
            <thead>
              <tr className="text-left text-xs uppercase tracking-wide text-foreground/70 font-bold bg-muted/60 whitespace-nowrap">
                <th className="py-3 px-4">User</th>
                <th className="py-3 pr-3">Role</th>
                <th className="py-3 pr-3">Started</th>
                <th className="py-3 pr-3">Expires</th>
                <th className="py-3 pr-3 w-32">Exam</th>
                <th className="py-3 pr-3 text-right">XP</th>
                <th className="py-3 pr-3">Joined</th>
                <th className="py-3 pr-3">Found us via</th>
                <th className="py-3 pr-4 w-36">Change role</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {users.map(user => {
                const answers = onboardingAnswers(user);
                return (
                <React.Fragment key={user.id}>
                <tr className="transition-colors hover:bg-muted/40">
                  <td className="py-3 px-4 max-w-[280px]">
                    <div className="flex items-center gap-3">
                      <span
                        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full border text-sm font-black ${
                          ROLE_STYLES[user.role] ?? ROLE_STYLES.suru
                        }`}
                        aria-hidden
                      >
                        {initials(user.name)}
                      </span>
                      <div className="min-w-0">
                        <div className="font-bold text-foreground truncate">{user.name}</div>
                        <div className="text-xs text-foreground/60 truncate">{user.email}</div>
                      </div>
                    </div>
                  </td>
                  <td className="py-3 pr-3">
                    <Badge
                      variant="outline"
                      className={`text-xs font-bold whitespace-nowrap ${ROLE_STYLES[user.role] ?? ROLE_STYLES.suru}`}
                    >
                      {ROLE_LABELS[user.role] ?? user.role}
                    </Badge>
                  </td>
                  <td className="py-3 pr-3 text-foreground/75 whitespace-nowrap">
                    {formatExamDate(user.planStartedAt)}
                  </td>
                  <td className="py-3 pr-3 whitespace-nowrap">
                    <ExpiryCell validUntil={user.planValidUntil} />
                  </td>
                  <td className="py-3 pr-3">
                    <select
                      aria-label={`Change ${user.name}'s exam`}
                      value={user.targetExam === 'FRENCH' ? `FRENCH:${user.frenchTest ?? 'TCF_CANADA'}` : user.targetExam}
                      disabled={savingId === user.id}
                      onChange={e => changeExam(user, e.target.value)}
                      className="h-9 rounded-lg border border-input bg-card px-2 text-sm font-semibold text-foreground disabled:opacity-50"
                    >
                      {EXAM_OPTIONS.map(option => (
                        <option key={option.value} value={option.value}>{option.label}</option>
                      ))}
                    </select>
                  </td>
                  <td className="py-3 pr-3 text-right font-bold text-amber-600 dark:text-amber-400 tabular-nums whitespace-nowrap">
                    {user.xp.toLocaleString('en-US')}
                  </td>
                  <td className="py-3 pr-3 text-foreground/75 whitespace-nowrap">{formatExamDate(user.createdAt)}</td>
                  <td className="py-3 pr-3 text-foreground/75 whitespace-nowrap">
                    {REFERRAL_LABELS[user.referralSource] ?? <span className="text-muted-foreground">Not asked</span>}
                  </td>
                  <td className="py-3 pr-4">
                    <div className="flex items-center gap-1.5">
                      <select
                        aria-label={`Change ${user.name}'s role`}
                        value={user.role}
                        disabled={savingId === user.id}
                        onChange={e => changeRole(user, e.target.value as UserRole)}
                        className="h-9 rounded-lg border border-input bg-card px-2 text-sm font-semibold text-foreground disabled:opacity-50"
                      >
                        {(ROLES.includes(user.role) ? ROLES : [...ROLES, user.role]).map(role => (
                          <option key={role} value={role}>
                            {ROLE_LABELS[role]}
                          </option>
                        ))}
                      </select>
                      {savingId === user.id && <Loader2 className="w-3.5 h-3.5 animate-spin text-muted-foreground" />}
                    </div>
                  </td>
                </tr>
                {answers.length > 0 && (
                  <tr className="!border-t-0">
                    <td colSpan={9} className="pb-3 pl-16 pr-4">
                      <dl aria-label={`${user.name}'s onboarding answers`} className="flex flex-wrap gap-1.5 text-xs">
                        {answers.map(([label, answer]) => (
                          <div key={label} className="flex gap-1 rounded-lg bg-muted/60 px-2 py-1">
                            <dt className="text-foreground/60">{label}:</dt>
                            <dd className="font-semibold text-foreground">{answer}</dd>
                          </div>
                        ))}
                      </dl>
                    </td>
                  </tr>
                )}
                </React.Fragment>
                );
              })}
            </tbody>
          </table>
        </div>

        {loading && (
          <div className="flex items-center justify-center gap-2 py-4 text-sm text-foreground/60">
            <Loader2 className="w-4 h-4 animate-spin" />
            <span>Loading users…</span>
          </div>
        )}

        {!loading && users.length === 0 && !error && (
          <p className="py-6 text-center text-sm text-foreground/60">No users match these filters.</p>
        )}

        <div className="flex items-center justify-between pt-1">
          <span className="text-sm text-foreground/70">
            Showing <b className="text-foreground">{from}–{to}</b> of <b className="text-foreground">{total.toLocaleString('en-US')}</b>
          </span>
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              className="font-bold text-xs"
              disabled={offset === 0 || loading}
              onClick={() => setOffset(Math.max(0, offset - PAGE_SIZE))}
            >
              Previous
            </Button>
            <Button
              variant="outline"
              size="sm"
              className="font-bold text-xs"
              disabled={offset + PAGE_SIZE >= total || loading}
              onClick={() => setOffset(offset + PAGE_SIZE)}
            >
              Next
            </Button>
          </div>
        </div>
      </Card>
    </div>
  );
}

/** "Ram Bahadur Thapa" → "RT", "sita" → "S". */
function initials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '?';
  const first = parts[0][0] ?? '';
  const last = parts.length > 1 ? parts[parts.length - 1][0] ?? '' : '';
  return (first + last).toUpperCase();
}

/**
 * When a plan runs out.
 *
 * Suru is the free tier and never expires, so it reads "None" rather than an
 * empty cell — scanning the column, an admin should not have to wonder whether
 * the date is missing or absent by design.
 *
 * A date already past is called out. The row's tier will read Suru by then,
 * because the hourly reconcile has dropped it, and without this the leftover
 * date would look like a live one.
 */
function ExpiryCell({ validUntil }: { validUntil?: string }) {
  if (!validUntil) return <span className="text-muted-foreground">None</span>;

  // Compared at end of day: a plan valid until the 8th is still valid on the 8th.
  const expired = new Date(`${validUntil}T23:59:59`) < new Date();

  return (
    <span className={expired ? 'text-rose-600 dark:text-rose-400 font-semibold' : 'text-foreground'}>
      {formatExamDate(validUntil)}
      {expired && <span className="ml-1 text-xs font-bold uppercase">expired</span>}
    </span>
  );
}
