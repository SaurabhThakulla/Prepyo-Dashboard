import React, { useCallback, useEffect, useState } from 'react';
import { Activity, CalendarDays, ClipboardList, Clock, Coins, Columns3, Filter, Flame, Gauge, LineChart, Loader2, MessageCircle, Search, Sparkles, Star, Trophy, UserCog, Users, X, Zap, type LucideIcon } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardTitle, CardDescription } from '@/components/ui/card';
import { DropdownMenu, DropdownMenuCheckboxItem, DropdownMenuContent, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Input } from '@/components/ui/input';
import { TabsContent } from '@/components/ui/tabs';
import { useToast } from '@/components/ui/toast';
import StudentActivityPanel from '@/institution/StudentActivity';
import StudentProgressPanel from '@/institution/StudentProgress';
import { ChoiceSelect, MiniStat, ProfileDialog, TONES } from '@/institution/ui';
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
  /** XP earned in the "Top XP" period; only when the list is ranked by one. */
  periodXp?: number;
  streakDays: number;
  createdAt: string;
  /** How they found Prepyo (youtube, instagram…), from onboarding; empty if not answered. */
  referralSource: string;
  /** The link they signed up from, by its utm_ tags; empty if it had none. */
  signupSource?: string;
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
/** "Top XP" periods, as the API's ?topXp= takes them; column names the XP column while it is on. */
const TOP_XP_OPTIONS: { value: string; label: string; column: string }[] = [
  { value: 'day', label: 'Today', column: 'XP today' },
  { value: 'week', label: '7 days', column: 'XP in 7 days' },
  { value: 'month', label: '30 days', column: 'XP in 30 days' },
  { value: 'all', label: 'Lifetime', column: 'XP' },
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
  const [topXp, setTopXp] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [unavailable, setUnavailable] = useState(false);
  const [savingId, setSavingId] = useState<string | null>(null);
  // The user whose details are open; kept apart from the list, so a change that filters them out leaves them open.
  const [opened, setOpened] = useState<AdminUser | null>(null);
  const [segmentsOpen, setSegmentsOpen] = useState(false);
  // This admin's own view, so it lives in this browser.
  const [hidden, setHidden] = useState(readHidden);
  const toggleColumn = (column: string) => {
    const next = hidden.includes(column) ? hidden.filter(other => other !== column) : [...hidden, column];
    setHidden(next);
    try {
      localStorage.setItem(HIDDEN_KEY, JSON.stringify(next));
    } catch { /* A full or blocked store only means the view is not remembered. */ }
  };

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ limit: String(PAGE_SIZE), offset: String(offset) });
      if (query) params.set('q', query);
      if (roleFilter) params.set('role', roleFilter);
      // The API takes the French test itself (TCF_CANADA) for French.
      if (examFilter) params.set('exam', examFilter.replace('FRENCH:', ''));
      if (joinedFilter) params.set('joined', joinedFilter);
      if (topXp) params.set('topXp', topXp);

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
  }, [offset, query, roleFilter, examFilter, joinedFilter, topXp]);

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

  // Pressing the period that is on goes back to newest first.
  const pickTopXp = (period: string) => {
    setOffset(0);
    setTopXp(period === topXp ? '' : period);
  };

  const filtered = Boolean(query || roleFilter || examFilter || joinedFilter || topXp);
  const clearFilters = () => {
    setOffset(0);
    setSearch('');
    setQuery('');
    setRoleFilter('');
    setExamFilter('');
    setJoinedFilter('');
    setTopXp('');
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

  // A filter that is on is never hidden.
  const segmentsShown = segmentsOpen || Boolean(examFilter || joinedFilter || topXp);
  // A list ranked by XP shows the XP first, where a phone has room for it.
  const shown = COLUMNS.filter(column => !hidden.includes(column));
  const columns = topXp ? ['XP' as const, ...shown.filter(column => column !== 'XP')] : shown;

  const cells = (user: AdminUser): Record<(typeof COLUMNS)[number], React.ReactNode> => ({
    Exam: <ChoiceSelect label={`Exam of ${user.name}`} value={examValue(user)} disabled={savingId === user.id} onChange={choice => changeExam(user, choice)} choices={EXAM_CHOICES} className={CELL_SELECT} />,
    Plan: <ChoiceSelect label={`Role of ${user.name}`} value={user.role} disabled={savingId === user.id} onChange={role => changeRole(user, role)} choices={roleChoices(user.role)} className={CELL_SELECT} />,
    XP: (
      <span className="flex items-center gap-2 font-bold tabular-nums">
        <span className="flex h-6 w-6 items-center justify-center rounded-md border border-sky-500 text-sky-500"><Zap className="h-3.5 w-3.5 fill-current" aria-hidden /></span>
        {(user.periodXp ?? user.xp).toLocaleString('en-US')}
      </span>
    ),
    Streak: (
      <span className="inline-flex items-center gap-2 rounded-full border border-border pr-3 text-xs font-bold uppercase tabular-nums">
        <span className="flex h-7 w-7 items-center justify-center rounded-full bg-emerald-100 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-400"><Flame className="h-4 w-4" aria-hidden /></span>
        {streakText(user.streakDays)}
      </span>
    ),
    'Found us via': REFERRAL_LABELS[user.referralSource] ?? '—',
  });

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
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-3">
            <CardTitle className="text-lg font-bold text-foreground">
              {roleFilter ? `${ROLE_LABELS[roleFilter] ?? roleFilter} users` : 'All users'}{' '}
              <span className="text-sm font-normal text-foreground/50">({total.toLocaleString('en-US')})</span>
            </CardTitle>
            <button
              type="button"
              aria-expanded={segmentsShown}
              onClick={() => setSegmentsOpen(!segmentsShown)}
              className="inline-flex h-8 items-center gap-1.5 rounded-[3px] border border-sky-400 bg-sky-50 px-2.5 text-xs font-bold text-sky-700 hover:bg-sky-100 dark:bg-sky-500/10 dark:text-sky-300"
            >
              <Filter className="h-3.5 w-3.5 fill-current" aria-hidden /> Segment search
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <form onSubmit={submitSearch} className="flex w-full items-center gap-2 sm:w-auto">
              <div className="relative min-w-0 flex-1">
                <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-foreground/50" />
                <Input
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                  placeholder="Search name, email or signup link"
                  className="h-8 pl-9 w-full rounded-[3px] md:w-64"
                />
              </div>
              <Button type="submit" size="sm" className="h-8 shrink-0 rounded-[3px] font-bold">
                Search
              </Button>
            </form>
            <DropdownMenu modal={false}>
              <DropdownMenuTrigger className="inline-flex h-8 items-center gap-1.5 rounded-[3px] border border-border bg-background px-2.5 text-xs font-bold text-foreground/70 hover:border-primary/40">
                <Columns3 className="h-3.5 w-3.5" aria-hidden /> Configure Table
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                {COLUMNS.map(column => (
                  <DropdownMenuCheckboxItem
                    key={column}
                    checked={!hidden.includes(column)}
                    onCheckedChange={() => toggleColumn(column)}
                    onSelect={event => event.preventDefault()}
                  >
                    {column}
                  </DropdownMenuCheckboxItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>

        {segmentsShown && (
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

          <div role="group" aria-label="Top XP" className="flex w-full sm:w-auto items-center sm:gap-1 rounded-lg bg-card p-1 border border-input">
            <span className="flex items-center gap-1 whitespace-nowrap px-1.5 text-[11px] font-bold text-foreground sm:text-xs">
              <Zap className="h-3.5 w-3.5 fill-current text-sky-500" aria-hidden /> Top XP
            </span>
            {TOP_XP_OPTIONS.map(option => (
              <button
                key={option.value}
                type="button"
                aria-pressed={topXp === option.value}
                onClick={() => pickTopXp(option.value)}
                className={`flex-auto whitespace-nowrap rounded-md px-1.5 py-1.5 text-[11px] sm:px-3 sm:py-1 sm:text-xs font-semibold transition-colors ${
                  topXp === option.value ? 'bg-primary text-primary-foreground' : 'text-foreground/70 hover:bg-muted'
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
        )}

        {error && (
          <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/25 text-sm font-medium text-rose-600 dark:text-rose-400">
            {error}
          </div>
        )}

        <div className="overflow-x-auto border border-border">
          <table className="w-full text-sm whitespace-nowrap">
            <thead>
              <tr className={`text-left text-xs uppercase tracking-wide text-foreground font-bold ${HEAD}`}>
                <th className={`${PINNED} ${HEAD} py-3 px-3`}>
                  User
                </th>
                {columns.map(column => (
                  <th key={column} className="relative py-3 px-3 before:absolute before:inset-y-1.5 before:left-0 before:w-px before:bg-slate-400/60">
                    {column === 'XP' ? TOP_XP_OPTIONS.find(option => option.value === topXp)?.column ?? column : column}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {users.map(user => {
                const cell = cells(user);
                const premium = user.role !== 'suru' && user.role !== 'admin';
                return (
                  <tr key={user.id} onClick={() => setOpened(user)} className="group cursor-pointer">
                    {/* Stays in view while the other columns scroll, so it needs a solid background. */}
                    <td className={`${PINNED} bg-card px-3 py-4 transition-colors group-hover:bg-muted`}>
                      <div className="flex w-36 items-center gap-3 sm:w-72">
                        <Star
                          role="img"
                          aria-label={premium ? 'Premium' : 'Not premium'}
                          className={`hidden h-4 w-4 shrink-0 fill-current sm:block ${premium ? 'text-amber-400' : 'text-slate-300 dark:text-slate-600'}`}
                        />
                        <span className={`hidden h-10 w-10 shrink-0 items-center justify-center rounded-[10px] text-base font-medium sm:flex ${tileColor(user.id)}`} aria-hidden>
                          {(user.name.trim()[0] ?? '?').toUpperCase()}
                        </span>
                        <div className="min-w-0">
                          {/* The row's click reaches here too; the button is for the keyboard and screen readers. */}
                          <button type="button" className="block max-w-full truncate font-bold text-foreground hover:underline">
                            {user.name}
                          </button>
                          <div className="text-xs text-foreground/60 truncate">{user.email}</div>
                        </div>
                      </div>
                    </td>
                    {columns.map(column => (
                      <td
                        key={column}
                        // Choosing an exam or plan must not open the user.
                        onClick={column === 'Exam' || column === 'Plan' ? event => event.stopPropagation() : undefined}
                        className="px-3 py-4 text-foreground/75 transition-colors group-hover:bg-muted/40"
                      >
                        {cell[column]}
                      </td>
                    ))}
                  </tr>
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

      <UserDialog user={opened} saving={savingId !== null} onClose={() => setOpened(null)} onRole={changeRole} onExam={changeExam} />
    </div>
  );
}

/** Every column after the name. */
const COLUMNS = ['Exam', 'Plan', 'XP', 'Streak', 'Found us via'] as const;
const HEAD = 'bg-[#d9e6ee] dark:bg-slate-800';
const PINNED = 'sticky left-0 z-10 !shadow-[1px_0_0_hsl(var(--border))]';
const CELL_SELECT = 'h-9 w-36 !rounded-[3px] !px-2 !text-xs !font-bold uppercase tracking-wide';

const TILE_COLORS = [
  'bg-red-300 text-red-800', 'bg-emerald-200 text-emerald-700', 'bg-fuchsia-200 text-fuchsia-700',
  'bg-cyan-200 text-cyan-700', 'bg-pink-200 text-pink-700', 'bg-amber-200 text-amber-700',
];
/** The same colour for a user every time. */
const tileColor = (id: string) => TILE_COLORS[[...id].reduce((sum, char) => sum + char.charCodeAt(0), 0) % TILE_COLORS.length];

const HIDDEN_KEY = 'prepyo-admin-hidden-user-columns';
function readHidden(): string[] {
  try {
    const list = JSON.parse(localStorage.getItem(HIDDEN_KEY) ?? '[]');
    return Array.isArray(list) ? list : [];
  } catch {
    return [];
  }
}

const roleChoices = (current: UserRole) => (ROLES.includes(current) ? ROLES : [...ROLES, current]).map(role => ({ id: role, name: ROLE_LABELS[role] }));
const streakText = (days: number) => `${days} ${days === 1 ? 'day' : 'days'}`;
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
      <TabsContent value="account" className="-mt-4 space-y-5">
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
                <MiniStat label="Streak" value={streakText(user.streakDays)} />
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
            <MiniStat label="Signup link" value={user.signupSource || 'Not tracked'} />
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
                onChange={role => onRole(user, role)}
                choices={roleChoices(user.role)}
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

/** What is left on the plan, then everything they have done since joining. */
function AccountUsage({ account: { usage, subscription } }: { account: UserAccount }) {
  const totals: [LucideIcon, string, string, string][] = [
    [ClipboardList, 'Practice answers', usage.practice.toLocaleString('en-US'), TONES.amber.icon],
    [Trophy, 'Mocks finished', usage.mocks.toLocaleString('en-US'), TONES.violet.icon],
    [Sparkles, 'Answers marked by AI', usage.aiEvaluations.toLocaleString('en-US'), TONES.blue.icon],
    [MessageCircle, 'AI Coach questions', usage.tutorMessages.toLocaleString('en-US'), TONES.green.icon],
    [Gauge, 'AI gradings used', oneDecimal(usage.aiGradings), TONES.blue.icon],
    // Costs under a dollar keep the fractions of a cent.
    [Coins, 'AI cost to us', `$${usage.aiCostUsd.toFixed(usage.aiCostUsd > 0 && usage.aiCostUsd < 1 ? 4 : 2)}`, TONES.amber.icon],
  ];
  return (
    <div className="overflow-hidden rounded-xl border border-border bg-background">
      <h3 className={STRIP}>Left on this plan</h3>
      <div className="grid divide-y divide-border sm:grid-cols-3 sm:divide-x sm:divide-y-0">
        <Meter
          label="AI marking"
          used={subscription.aiGradingsUsed ?? 0}
          limit={subscription.aiGradingsLimit ?? 0}
          note={subscription.aiGradingsRenewOn ? `Resets ${formatExamDate(subscription.aiGradingsRenewOn)}` : ''}
        />
        <Meter label="Practice today" used={subscription.dailySubTestsUsed} limit={subscription.unlimited ? null : subscription.dailySubTestsLimit} note="Resets every day" />
        <Meter label="Full mocks" used={subscription.mockTestsUsed} limit={subscription.totalMockTestsAllowed} note="" />
      </div>
      <h3 className={`${STRIP} border-t`}>Since joining</h3>
      {/* The 1px gaps over the border colour draw the lines between the cells. */}
      <dl className="grid grid-cols-2 gap-px bg-border sm:grid-cols-3">
        {totals.map(([Icon, label, value, tone]) => (
          <div key={label} className="flex items-center gap-3 bg-background px-3 py-3 sm:px-4">
            <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${tone}`}><Icon className="h-4 w-4" aria-hidden /></span>
            <div className="flex min-w-0 flex-col-reverse">
              <dt className="text-xs leading-snug text-muted-foreground">{label}</dt>
              <dd className="font-display text-lg font-semibold leading-tight tabular-nums text-foreground">{value}</dd>
            </div>
          </div>
        ))}
      </dl>
    </div>
  );
}

const STRIP = `border-b border-border px-4 py-2 text-xs font-bold uppercase tracking-wide text-foreground ${HEAD}`;
const oneDecimal = (value: number) => (Math.round(value * 10) / 10).toLocaleString('en-US');

/** One allowance: how much is left, as a number and a bar. No limit (null) has no bar. */
function Meter({ label, used, limit, note }: { label: string; used: number; limit: number | null; note: string }) {
  const share = limit ? Math.min(100, (used / limit) * 100) : 100;
  return (
    <div className="px-4 py-3">
      <p className="text-xs font-semibold text-muted-foreground">{label}</p>
      <p className="mt-1 text-foreground">
        <span className="font-display text-xl font-semibold tabular-nums">{limit === null ? 'No limit' : oneDecimal(Math.max(0, limit - used))}</span>
        {limit !== null && <span className="text-xs text-muted-foreground"> left of {limit.toLocaleString('en-US')}</span>}
      </p>
      {limit !== null && (
        <div className="mt-2 h-2 overflow-hidden rounded-full bg-muted" aria-hidden>
          <div className={`h-full rounded-full ${share >= 90 ? 'bg-rose-500' : share >= 70 ? 'bg-amber-500' : 'bg-emerald-500'}`} style={{ width: `${100 - share}%` }} />
        </div>
      )}
      <p className="mt-1.5 text-xs text-muted-foreground">{oneDecimal(used)} used{note && ` · ${note}`}</p>
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="space-y-3">
      {/* The negative margins undo ProfileDialog's padding, so the strip reaches both edges. */}
      <h3 className={`${STRIP} -mx-4 border-t sm:-mx-5 sm:px-5`}>{title}</h3>
      {children}
    </section>
  );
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
