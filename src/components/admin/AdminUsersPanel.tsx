import React, { useCallback, useEffect, useState } from 'react';
import { Activity, CalendarDays, ChevronRight, ClipboardList, Clock, LineChart, Loader2, MessageCircle, Search, Sparkles, Trophy, UserCog, Users, X, Zap } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { TabsContent } from '@/components/ui/tabs';
import { useToast } from '@/components/ui/toast';
import StudentActivityPanel from '@/institution/StudentActivity';
import StudentProgressPanel from '@/institution/StudentProgress';
import { ChoiceSelect, MiniStat, ProfileDialog, TONES, UsageBox } from '@/institution/ui';
import { api, ApiError, errorMessage } from '@/lib/api';
import { formatExamDate } from '@/lib/dates';
import { formatPlanName, planCurrency } from '@/lib/subscriptions';
import { REFERRAL_LABELS, START_LABELS, StudyGoal, formatScore, goalLabel, type OnboardingStart } from '@/components/onboarding/onboarding';
import { ExamType, FRENCH_LEVELS, ROLE_LABELS, SubscriptionState, UserRole, isCdsSchemaExam, japaneseTest, type JLPTLevel } from '@/lib/types';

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
 * "other" without being asked, so theirs is left out. CDS and NCC learners are
 * not asked for a goal, target or exam date: they all start on the usual target.
 */
export function onboardingAnswers(user: AdminUser): [string, string][] {
  if (!user.onboarded) return [];
  const exam = user.targetExam as ExamType;
  const usual = isCdsSchemaExam(exam);
  const asked = Boolean(user.onboardingStart) && !usual;
  const answers: [string, string | undefined][] = [
    ['Level', exam === 'JLPT' ? japaneseTest(user) : exam === 'FRENCH' ? FRENCH_LEVELS.find(level => level.id === user.frenchLevel)?.label : undefined],
    ['Goal', user.studyGoal && !usual && (asked || user.studyGoal !== 'other') ? goalLabel(user.studyGoal) : undefined],
    ['Target', user.targetScore != null ? `${formatScore(exam, user.targetScore)}${usual ? ' (usual target)' : ''}` : asked ? 'Not sure yet' : undefined],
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

const EXAM_CHOICES = EXAM_OPTIONS.map(option => ({ id: option.value, name: option.label }));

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
  // The user whose details are open; kept apart from the list, so a change that filters them out leaves them open.
  const [opened, setOpened] = useState<AdminUser | null>(null);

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
      setOpened(current => (current?.id === user.id ? data.user : current));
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
      setOpened(current => (current?.id === user.id ? data.user : current));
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
      <div className="grid grid-cols-2 sm:grid-cols-[repeat(auto-fit,minmax(9rem,1fr))] gap-3">
        <button
          type="button"
          onClick={() => pickRole('')}
          aria-pressed={roleFilter === ''}
          className={`p-3 sm:p-4 rounded-2xl border bg-card text-left transition-all ${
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
              className={`p-3 sm:p-4 rounded-2xl border bg-card text-left transition-all ${
                active ? 'border-primary ring-2 ring-primary/20' : 'border-border hover:border-primary/40'
              }`}
            >
              <div className="flex items-center justify-between text-xs font-semibold text-foreground/60">
                <span>{ROLE_LABELS[entry.role] ?? entry.role}</span>
                <span className={`h-2.5 w-2.5 rounded-full border ${ROLE_STYLES[entry.role] ?? ROLE_STYLES.suru}`} />
              </div>
              <div className="mt-2 font-display text-2xl font-bold text-foreground tabular-nums">{entry.count.toLocaleString('en-US')}</div>
              <span className="text-xs capitalize text-foreground/50">{entry.plan || 'access level'}</span>
            </button>
          );
        })}
      </div>

      <Card className="p-4 sm:p-6 space-y-4 sm:space-y-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="space-y-0.5">
            <CardTitle className="text-lg font-bold text-foreground">
              {roleFilter ? `${ROLE_LABELS[roleFilter] ?? roleFilter} users` : 'All users'}
            </CardTitle>
            <CardDescription className="text-sm text-foreground/60">
              Click a user to see their practice, progress and account.
            </CardDescription>
          </div>

          <form onSubmit={submitSearch} className="flex items-center gap-2">
            <div className="relative min-w-0 flex-1">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-foreground/50" />
              <Input
                value={search}
                onChange={e => setSearch(e.target.value)}
                placeholder="Search name or email"
                className="pl-9 w-full md:w-64"
              />
            </div>
            <Button type="submit" size="sm" className="shrink-0 font-bold">
              Search
            </Button>
          </form>
        </div>

        <div className="flex flex-wrap items-center gap-2 sm:gap-3 rounded-xl bg-muted/50 p-2">
          <ChoiceSelect
            label="Filter by exam"
            value={examFilter}
            onChange={pickExam}
            choices={[{ id: '', name: 'All exams' }, ...EXAM_CHOICES]}
            className="h-9 w-full sm:w-44"
          />

          <div role="group" aria-label="Signed up" className="flex w-full sm:w-auto items-center sm:gap-1 rounded-lg bg-card p-1 border border-input">
            <CalendarDays className="hidden sm:block ml-1.5 mr-0.5 h-4 w-4 text-foreground/50" aria-hidden />
            {JOINED_OPTIONS.map(option => (
              <button
                key={option.value || 'any'}
                type="button"
                aria-pressed={joinedFilter === option.value}
                onClick={() => pickJoined(option.value)}
                className={`flex-auto whitespace-nowrap rounded-md px-1.5 py-1.5 text-[11px] sm:px-3 sm:py-1 sm:text-xs font-semibold transition-colors ${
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
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-xs uppercase tracking-wide text-foreground/70 font-bold bg-muted/60 whitespace-nowrap">
                <th className="py-3 px-4">User</th>
                <th className="hidden py-3 pr-3 sm:table-cell">Exam</th>
                <th className="hidden py-3 pr-3 sm:table-cell">Plan</th>
                <th className="py-3 pr-3 hidden sm:table-cell">Joined</th>
                <th className="w-10"><span className="sr-only">Open</span></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {users.map(user => (
                <tr key={user.id} onClick={() => setOpened(user)} className="cursor-pointer transition-colors hover:bg-muted/40">
                  <td className="w-full max-w-0 px-3 py-3 sm:px-4">
                    <div className="flex items-center gap-3">
                      <span
                        className={`hidden sm:flex h-9 w-9 shrink-0 items-center justify-center rounded-full border text-sm font-black ${
                          ROLE_STYLES[user.role] ?? ROLE_STYLES.suru
                        }`}
                        aria-hidden
                      >
                        {initials(user.name)}
                      </span>
                      <div className="min-w-0">
                        {/* The row's click reaches here too; the button is for the keyboard and screen readers. */}
                        <button type="button" className="block max-w-full truncate font-bold text-foreground hover:underline">
                          {user.name}
                        </button>
                        <div className="text-xs text-foreground/60 truncate">{user.email}</div>
                        {/* The columns a phone has no room for. */}
                        <div className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-foreground/75 sm:hidden">
                          <RoleBadge role={user.role} /> {examLabel(user)} · {formatExamDate(user.createdAt)}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="hidden py-3 pr-3 text-foreground/75 whitespace-nowrap sm:table-cell">{examLabel(user)}</td>
                  <td className="hidden py-3 pr-3 sm:table-cell"><RoleBadge role={user.role} /></td>
                  <td className="py-3 pr-3 text-foreground/75 whitespace-nowrap hidden sm:table-cell">{formatExamDate(user.createdAt)}</td>
                  <td className="py-3 pr-3 text-muted-foreground"><ChevronRight className="h-4 w-4" aria-hidden /></td>
                </tr>
              ))}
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

      <UserDialog user={opened} saving={savingId !== null} onClose={() => setOpened(null)} onRole={changeRole} onExam={changeExam} />
    </div>
  );
}

const examValue = (user: AdminUser) => (user.targetExam === 'FRENCH' ? `FRENCH:${user.frenchTest || 'TCF_CANADA'}` : user.targetExam);
const examLabel = (user: AdminUser) => EXAM_OPTIONS.find(option => option.value === examValue(user))?.label ?? user.targetExam;

function RoleBadge({ role }: { role: UserRole }) {
  return (
    <Badge variant="outline" className={`text-xs font-bold whitespace-nowrap ${ROLE_STYLES[role] ?? ROLE_STYLES.suru}`}>
      {ROLE_LABELS[role] ?? role}
    </Badge>
  );
}

/** One user's activity, progress and account, in the views a consultancy sees its students in. */
function UserDialog({ user, saving, onClose, onRole, onExam }: {
  user: AdminUser | null;
  saving: boolean;
  onClose: () => void;
  onRole: (user: AdminUser, role: UserRole) => void;
  onExam: (user: AdminUser, choice: string) => void;
}) {
  const [account, setAccount] = useState<UserAccount | null>(null);
  const [failed, setFailed] = useState<string | null>(null);
  // Read again when a new role or exam changes the plan's allowances.
  const { id, role, targetExam } = user ?? {};
  useEffect(() => {
    if (!id) return;
    let current = true;
    setAccount(null);
    setFailed(null);
    api.get<{ account: UserAccount }>(`/admin/users/${id}/account`)
      .then(data => current && setAccount(data.account))
      .catch(err => current && setFailed(errorMessage(err)));
    return () => { current = false; };
  }, [id, role, targetExam]);

  const toast = useToast();
  const [lifting, setLifting] = useState(false);
  const liftBan = async () => {
    setLifting(true);
    try {
      await api.delete(`/admin/users/${id}/ban`);
      setAccount(current => current && { ...current, bannedUntil: null });
      toast.success('Ban lifted', `${user?.name} can sign in again.`);
    } catch (err) {
      toast.error('Could not lift the ban', errorMessage(err));
    } finally {
      setLifting(false);
    }
  };

  if (!user) return null;
  const waiting = failed
    ? <p role="alert" className="text-rose-600 dark:text-rose-400">{failed}</p>
    : <p className="flex items-center gap-2 text-muted-foreground"><Loader2 className="h-4 w-4 animate-spin" /> Loading details…</p>;
  return (
    <ProfileDialog
      open
      onClose={onClose}
      name={user.name}
      email={user.email}
      pills={<><RoleBadge role={user.role} /> <span className="rounded-md border border-border bg-card px-2 py-0.5 font-semibold text-foreground">{examLabel(user)}</span></>}
      stats={[
        { label: 'XP', value: user.xp.toLocaleString('en-US'), icon: Zap, tone: TONES.violet },
        { label: 'Joined', value: formatExamDate(user.createdAt), icon: CalendarDays, tone: TONES.blue },
        { label: 'Plan expires', value: <ExpiryCell validUntil={user.planValidUntil} />, icon: Clock, tone: TONES.green },
      ]}
      tabs={[
        ['activity', 'Activity', Activity],
        ['progress', 'Progress', LineChart],
        ['account', 'Account', UserCog],
      ]}
    >
      <TabsContent value="activity" className="mt-0 space-y-6">
        {account ? <AccountUsage account={account} /> : waiting}
        <StudentActivityPanel id={user.id} days={0} period="all time" base="/admin/users" />
      </TabsContent>
      <TabsContent value="progress" className="mt-0">
        {/* Keyed by exam: switching it changes which mocks and target are shown. */}
        <StudentProgressPanel key={examValue(user)} id={user.id} base="/admin/users" />
      </TabsContent>
      <TabsContent value="account" className="mt-0 space-y-6">
        <Section title="Plan">
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            <MiniStat label="Plan" value={formatPlanName(user.planId)} />
            <MiniStat label="Started" value={formatExamDate(user.planStartedAt)} />
            <MiniStat label="Expires" value={<ExpiryCell validUntil={user.planValidUntil} />} />
            {account && (
              <>
                <MiniStat label="Card renewal" value={renewalText(account.renewal)} />
                {account.queuedPlans.length > 0 && <MiniStat label="Starts next" value={account.queuedPlans.map(formatPlanName).join(', ')} />}
              </>
            )}
          </div>
        </Section>

        <Section title="Payments">
          {!account ? waiting : account.payments.length === 0 ? (
            <p className="text-muted-foreground">No payments yet.</p>
          ) : (
            <ul className="divide-y divide-border rounded-xl border border-border">
              {account.payments.map(payment => (
                <li key={payment.transactionId} className="flex items-start justify-between gap-3 px-3 py-2.5">
                  <div className="min-w-0">
                    <p className="font-semibold text-foreground">{formatPlanName(payment.planId)}{payment.days > 0 && ` · ${payment.days} days`}</p>
                    <p className="break-all text-xs text-muted-foreground">
                      {formatExamDate(payment.createdAt)} · {payment.gateway} · {payment.transactionId}
                    </p>
                  </div>
                  <div className="shrink-0 text-right">
                    <p className="font-semibold tabular-nums text-foreground">{planCurrency(payment.planId)} {payment.amount.toLocaleString('en-US')}</p>
                    <p className={`text-xs font-semibold capitalize ${PAYMENT_STYLES[payment.status] ?? 'text-muted-foreground'}`}>
                      {payment.status === 'success' ? 'Paid' : payment.status}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Section>

        <Section title="Sign-in">
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            <MiniStat label="Joined" value={formatExamDate(user.createdAt)} />
            {account && (
              <>
                <MiniStat label="Google sign-in" value={account.googleSignIn ? 'Linked' : 'Not linked'} />
                <MiniStat label="Last sign-in" value={formatExamDate(account.lastSignInAt ?? undefined, 'Signed out')} />
                <MiniStat label="Last practised" value={formatExamDate(account.lastPracticeOn ?? undefined, 'Never')} />
                <MiniStat label="Streak" value={`${user.streakDays} ${user.streakDays === 1 ? 'day' : 'days'}`} />
                <MiniStat label="Timezone" value={account.timezone} />
                {account.banCount > 0 && <MiniStat label="Bans so far" value={account.banCount} />}
              </>
            )}
          </div>
          {account?.bannedUntil && (
            <div role="status" className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-rose-500/25 bg-rose-500/10 px-3 py-2.5">
              <p className="min-w-0 flex-1 text-rose-700 dark:text-rose-300">
                Banned until {new Date(account.bannedUntil).toLocaleString('en-US', { dateStyle: 'medium', timeStyle: 'short' })} for signing in on several devices.
              </p>
              <Button type="button" size="sm" variant="outline" disabled={lifting} onClick={() => void liftBan()}>Lift ban</Button>
            </div>
          )}
        </Section>

        <Section title="Onboarding answers">
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            <MiniStat label="Found us via" value={REFERRAL_LABELS[user.referralSource] ?? 'Not answered'} />
            {onboardingAnswers(user).map(([label, answer]) => <MiniStat key={label} label={label} value={answer} />)}
          </div>
        </Section>

        <Section title="Change exam or role">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <span className="block font-semibold text-foreground">Exam</span>
              <ChoiceSelect label="Exam" value={examValue(user)} disabled={saving} onChange={choice => onExam(user, choice)} choices={EXAM_CHOICES} className="h-10 w-full" />
              <span className="block text-xs text-muted-foreground">Switching the exam clears their target score.</span>
            </div>
            <div className="space-y-1.5">
              <span className="block font-semibold text-foreground">Role</span>
              <ChoiceSelect
                label="Role"
                value={user.role}
                disabled={saving}
                onChange={role => onRole(user, role as UserRole)}
                choices={(ROLES.includes(user.role) ? ROLES : [...ROLES, user.role]).map(role => ({ id: role, name: ROLE_LABELS[role] }))}
                className="h-10 w-full"
              />
              <span className="block text-xs text-muted-foreground">
                Changing a tier grants that plan for its full length, starting today. Admin is an access level and leaves the plan alone.
              </span>
            </div>
          </div>
        </Section>
      </TabsContent>
    </ProfileDialog>
  );
}

/** GET /admin/users/{id}/account. */
interface UserAccount {
  googleSignIn: boolean;
  /** Null once they have signed out. */
  lastSignInAt: string | null;
  lastPracticeOn: string | null;
  timezone: string;
  subscription: SubscriptionState;
  /** Counted since they joined. */
  usage: { practice: number; mocks: number; aiEvaluations: number; tutorMessages: number; aiGradings: number; aiCostUsd: number };
  renewal: { planId: string; nextBilledAt: string | null; cancelAt: string | null } | null;
  queuedPlans: string[];
  /** Set while banned for signing in on several devices. */
  bannedUntil: string | null;
  banCount: number;
  payments: { planId: string; gateway: string; transactionId: string; amount: number; status: string; days: number; createdAt: string }[];
}

const PAYMENT_STYLES: Record<string, string> = {
  success: 'text-emerald-600 dark:text-emerald-400',
  pending: 'text-amber-600 dark:text-amber-400',
  failed: 'text-rose-600 dark:text-rose-400',
};

function renewalText(renewal: UserAccount['renewal']): string {
  if (!renewal) return 'None';
  if (renewal.cancelAt) return `Ends ${formatExamDate(renewal.cancelAt)}`;
  return renewal.nextBilledAt ? `Renews ${formatExamDate(renewal.nextBilledAt)}` : 'On';
}

function AccountUsage({ account: { usage, subscription } }: { account: UserAccount }) {
  const total = Math.round(usage.aiGradings * 10) / 10;
  return (
    <UsageBox
      title="Used since joining"
      counts={[
        { icon: ClipboardList, value: usage.practice, label: 'Practice answers', tone: TONES.amber },
        { icon: Trophy, value: usage.mocks, label: 'Mocks finished', tone: TONES.violet },
        { icon: Sparkles, value: usage.aiEvaluations, label: 'Answers marked by AI', tone: TONES.blue },
        { icon: MessageCircle, value: usage.tutorMessages, label: 'AI Coach questions', tone: TONES.green },
      ]}
      gradings={{ used: subscription.aiGradingsUsed ?? 0, limit: subscription.aiGradingsLimit ?? 0, note: `resets ${formatExamDate(subscription.aiGradingsRenewOn)}` }}
    >
      <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2 text-xs sm:grid-cols-4">
        <Fact label="AI gradings, all time">{total.toLocaleString('en-US')}</Fact>
        <Fact label="AI cost, all time">${usage.aiCostUsd.toFixed(usage.aiCostUsd < 1 ? 4 : 2)}</Fact>
        <Fact label="Practice today">{subscription.dailySubTestsUsed}{subscription.unlimited ? ' · no limit' : ` of ${subscription.dailySubTestsLimit}`}</Fact>
        <Fact label="Full mocks used">{subscription.mockTestsUsed} of {subscription.totalMockTestsAllowed}</Fact>
      </dl>
    </UsageBox>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="space-y-2.5">
      <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">{title}</h3>
      {children}
    </section>
  );
}

function Fact({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <dt className="text-muted-foreground">{label}</dt>
      <dd className="font-semibold tabular-nums text-foreground">{children}</dd>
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
