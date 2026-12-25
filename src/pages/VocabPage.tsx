import React, { useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { CheckCircle2, Loader2, Pencil, Play, Plus, RotateCcw, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useToast } from '@/components/ui/toast';
import { SayButton } from '@/components/vocab/sound';
import WordCards from '@/components/vocab/WordCards';
import WordTile from '@/components/vocab/WordTile';
import { useApp } from '@/context/AppContext';
import { errorMessage } from '@/lib/api';
import { dailyDeck, DAILY_WORDS, daysOf, forgottenWords, useDailyVocab, wordsOfDay } from '@/lib/dailyVocab';
import type { ScriptLanguage } from '@/lib/listeningScript';
import { isInstitutionStudent } from '@/lib/types';
import { MAX_NOTE, NewWord, useVocab, vocabLanguage, VocabWord } from '@/lib/vocab';

const LANGUAGE_NAME: Record<ScriptLanguage, string> = { en: 'English', ko: 'Korean', ja: 'Japanese', fr: 'French' };

/** The best-known box of the review schedule (reviewIntervals on the server). */
const TOP_BOX = 5;

/** Where a learner finds words to save, by language. */
const HOW_TO_SAVE: Record<ScriptLanguage, string> = {
  en: 'Tap any word in a practice passage or question, then press Save word.',
  fr: 'Tap any word in a reading text or a writing or speaking task, or open a Learn lesson, then press Save word.',
  ko: 'Press Save word on any new word in a Learn lesson.',
  ja: 'Press Save word on any new word in a Learn lesson.',
};

/** Ten new words a day, and the learner's own word bank. */
export default function VocabPage() {
  const { activeExam, loading } = useApp();
  const language = vocabLanguage(activeExam);
  if (loading) return null;
  if (!language) return <Navigate to="/dashboard" replace />;
  return (
    <Tabs key={language} defaultValue="daily" className="mx-auto w-full max-w-4xl px-4 py-6 pb-10 sm:px-6 lg:px-8">
      <h1 className="mb-4 font-display text-2xl font-semibold text-foreground sm:text-3xl">Vocabulary</h1>
      <TabsList>
        <TabsTrigger value="daily" className="min-h-9 px-5 text-sm">Daily Vocab</TabsTrigger>
        <TabsTrigger value="mine" className="min-h-9 gap-2 px-5 text-sm">My Vocab <DueCount language={language} /></TabsTrigger>
      </TabsList>
      <TabsContent value="daily"><DailyWords language={language} /></TabsContent>
      <TabsContent value="mine"><WordBank language={language} /></TabsContent>
    </Tabs>
  );
}

/** How many of today's words Home shows; the rest are on the Vocab page. */
const HOME_WORDS = 4;

/** Today's ten words and the ones forgotten before. The set waits until its cards are done; the next ten open the day after. Home shows them in short. */
export function DailyWords({ language, home = false }: { language: ScriptLanguage; home?: boolean }) {
  const { activeExam, user } = useApp();
  const toast = useToast();
  const deck = dailyDeck(activeExam, user);
  const { today, finish } = useDailyVocab(deck.id);
  const [learning, setLearning] = useState(false);
  // The cards turned over since the page opened.
  const [opened, setOpened] = useState<ReadonlySet<string>>(new Set());

  if (today.isPending) return <Loading>Loading today’s words…</Loading>;
  if (today.isError) return <LoadError error={today.error} onRetry={() => void today.refetch()} />;

  const { day, done, forgotten } = today.data;
  const fresh = wordsOfDay(deck, day);
  // Once today is done, the forgotten words are tomorrow's.
  const { again, waiting } = done ? { again: [], waiting: [] } : forgottenWords(deck, day, forgotten);
  const words = [...again, ...fresh];
  if (learning) {
    return (
      <WordCards
        words={words}
        language={language}
        busy={finish.isPending}
        doneTitle="Today’s words are done!"
        onFinish={done ? undefined : (missed, next) => finish.mutate([...waiting, ...missed].map(w => w.word), { onSuccess: next, onError: error => toast.error('Could not save today’s words', errorMessage(error)) })}
        onClose={() => setLearning(false)}
      />
    );
  }

  const learned = Math.max(0, Math.min(deck.words.length, (day + (done ? 1 : 0)) * DAILY_WORDS) - forgotten.length);
  const dayLabel = `Day ${(day % daysOf(deck)) + 1} of ${daysOf(deck)}`;
  const startLabel = done ? 'Practise again' : 'Start learning';
  if (home) {
    return (
      <section aria-label="Daily Vocab" className="space-y-4 rounded-2xl border border-border/80 bg-card p-4 shadow-sm sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-lg font-bold text-foreground">Daily Vocab</h2>
            <p className="text-sm text-muted-foreground">{dayLabel} · {done ? 'Done for today!' : `${words.length} words today`}</p>
          </div>
          <Button onClick={() => setLearning(true)} className="gap-2 rounded-full px-5">
            {done ? <RotateCcw className="h-4 w-4" /> : <Play className="h-4 w-4 fill-current" />} {startLabel}
          </Button>
        </div>
        <ul className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
          {words.slice(0, HOME_WORDS).map((word, i) => <WordTile key={word.word} word={word} index={i} language={language} />)}
        </ul>
        <Link to="/vocab" className="block text-center text-sm font-semibold text-primary hover:underline">See all {words.length} words and My Vocab</Link>
      </section>
    );
  }
  const comeBack = `${forgotten.length} forgotten ${forgotten.length === 1 ? 'word comes' : 'words come'} back`;
  return (
    <div className="space-y-6 pt-3">
      <Hero
        label={dayLabel}
        title={done ? 'Done for today!' : again.length ? `${DAILY_WORDS} new words + ${again.length} to try again` : `${DAILY_WORDS} new words today`}
        text={done ? (forgotten.length ? `Ten new words open tomorrow, and ${comeBack}.` : 'Ten new words open tomorrow.') : 'Tap a card to hear the word and see its meaning. Then test yourself.'}
        action={
          <HeroButton onClick={() => setLearning(true)}>
            {done ? <RotateCcw className="h-5 w-5" /> : <Play className="h-5 w-5 fill-current" />}
            {startLabel}
          </HeroButton>
        }
      >
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm font-semibold">
          <span role="img" aria-label={`${opened.size} of ${words.length} cards opened`} className="flex flex-wrap gap-1.5">
            {words.map(({ word }) => (
              <span key={word} className={`h-2.5 w-2.5 rounded-full transition-colors ${done || opened.has(word) ? 'bg-amber-300' : 'bg-white/30'}`} />
            ))}
          </span>
          {learned > 0 && <span className="inline-flex items-center gap-1.5"><CheckCircle2 className="h-4 w-4 text-emerald-300" /> {learned} words learned so far</span>}
        </div>
      </Hero>
      {[{ title: 'You forgot these before', list: again }, { title: 'New today', list: fresh }].map(({ title, list }) => list.length > 0 && (
        <section key={title} className="space-y-3">
          {again.length > 0 && <h2 className="font-display text-lg font-bold text-foreground">{title}</h2>}
          <ul className="grid grid-cols-1 gap-4 min-[420px]:grid-cols-2 lg:grid-cols-3">
            {list.map((word, i) => (
              <WordTile key={word.word} word={word} index={i} language={language} onOpen={() => setOpened(seen => new Set(seen).add(word.word))} />
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}

/** The blue banner on top of both sections, with Danfe. */
function Hero({ label, title, text, action, children }: { label?: string; title: string; text: string; action?: React.ReactNode; children?: React.ReactNode }) {
  return (
    <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[color:var(--brand-from,#2a56cf)] via-primary to-[color:var(--brand-to,#132e7d)] p-5 text-white shadow-float dark:from-blue-900 dark:via-blue-950 dark:to-slate-950 sm:p-7">
      <span aria-hidden className="pointer-events-none absolute -right-14 -top-20 h-60 w-60 rounded-full border-[28px] border-white/10" />
      <img src="/danfe.svg" alt="" className="danfe-wait absolute bottom-0 right-4 h-24 max-h-[calc(100%-1rem)] sm:right-8 sm:h-40" />
      <div className="relative space-y-4 pr-20 sm:pr-44">
        <div className="space-y-1.5">
          {label && <span className="inline-block rounded-full bg-amber-300 px-3 py-1 text-xs font-bold text-amber-950">{label}</span>}
          <h2 className="font-display text-2xl font-bold sm:text-3xl">{title}</h2>
          <p className="text-sm text-white/85">{text}</p>
        </div>
        {children}
        {action}
      </div>
    </section>
  );
}

function HeroButton({ onClick, children }: { onClick: () => void; children: React.ReactNode }) {
  return (
    <Button size="lg" onClick={onClick} className="h-12 gap-2 rounded-2xl border-b-4 border-amber-600 bg-amber-400 px-6 text-base font-bold text-amber-950 hover:bg-amber-300">
      {children}
    </Button>
  );
}

/** How many saved words wait for review, on the My Vocab tab. */
function DueCount({ language }: { language: ScriptLanguage }) {
  const { bank } = useVocab(language);
  const due = bank.data?.words.filter(w => w.due).length ?? 0;
  if (!due) return null;
  return <span aria-label={`${due} to review`} className="rounded-full bg-amber-400 px-2 py-0.5 text-xs font-bold tabular-nums text-amber-950">{due}</span>;
}

function Loading({ children }: { children: React.ReactNode }) {
  return (
    <div role="status" className="flex items-center justify-center gap-2 py-10 text-sm text-muted-foreground">
      <Loader2 className="h-4 w-4 animate-spin" /> {children}
    </div>
  );
}

function LoadError({ error, onRetry }: { error: unknown; onRetry: () => void }) {
  return (
    <Card className="flex flex-col items-center gap-3 p-6 text-center text-sm text-muted-foreground">
      {errorMessage(error)}
      <Button variant="outline" className="rounded-full" onClick={onRetry}>Try again</Button>
    </Card>
  );
}

/** A saved word: a tap anywhere on it opens it for editing. */
function WordRow({ word, language, onEdit }: { word: VocabWord; language: ScriptLanguage; onEdit: () => void }) {
  return (
    <li className="relative flex items-center gap-3 p-4 transition-colors hover:bg-primary/5">
      <button type="button" aria-label={`Edit ${word.word}`} onClick={onEdit} className="absolute inset-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary" />
      <div className="pointer-events-none min-w-0 flex-1 space-y-0.5 break-words">
        <p>
          <span lang={language} className="text-lg font-bold text-foreground">{word.word}</span>
          {word.reading && <span className="ml-2 text-sm text-sky-700 dark:text-sky-300">{word.reading}</span>}
        </p>
        <p className="text-sm text-foreground/80">{word.meaning}</p>
        {word.example && <p lang={language} className="text-sm italic text-muted-foreground">{word.example}</p>}
        <span role="img" aria-label={`Known ${word.box} of ${TOP_BOX}`} className="flex gap-1 pt-1.5">
          {Array.from({ length: TOP_BOX }, (_, i) => (
            <span key={i} className={`h-1.5 w-6 rounded-full ${i < word.box ? 'bg-emerald-500' : 'bg-muted'}`} />
          ))}
        </span>
      </div>
      <span className="relative"><SayButton word={word.word} language={language} /></span>
      <Pencil aria-hidden className="pointer-events-none h-4 w-4 shrink-0 text-muted-foreground" />
    </li>
  );
}

function WordBank({ language }: { language: ScriptLanguage }) {
  const { user } = useApp();
  const { bank } = useVocab(language);
  const [search, setSearch] = useState('');
  // The word being edited, or 'new'.
  const [editing, setEditing] = useState<VocabWord | 'new' | null>(null);
  // Fixed when the review starts: words stop being due as they are answered.
  const [session, setSession] = useState<VocabWord[] | null>(null);

  if (session) return <Review words={session} language={language} onClose={() => setSession(null)} />;

  const words = bank.data?.words ?? [];
  const due = words.filter(w => w.due);
  const needle = search.trim().toLowerCase();
  const shown = words.filter(w => [w.word, w.reading, w.meaning].some(text => text.toLowerCase().includes(needle)));
  const full = !!bank.data && words.length >= bank.data.limit;
  const canUpgrade = !!bank.data && bank.data.limit < bank.data.premiumLimit && !isInstitutionStudent(user);

  return (
    <div className="space-y-6 pt-3">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-muted-foreground">
          Your own {LANGUAGE_NAME[language]} words{bank.data ? `: ${words.length} of ${bank.data.limit.toLocaleString('en')} saved` : ''}.
        </p>
        <Button onClick={() => setEditing('new')} disabled={!bank.data || full} className="shrink-0 gap-2 self-start rounded-full px-5 sm:self-auto">
          <Plus className="h-4 w-4" /> Add a word
        </Button>
      </div>

      {bank.isPending && <Loading>Loading your words…</Loading>}
      {bank.isError && <LoadError error={bank.error} onRetry={() => void bank.refetch()} />}

      {full && (
        <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-4 text-sm text-amber-900 dark:text-amber-200">
          Your word bank is full. Delete a word to make room
          {canUpgrade ? <>, or <Link to="/subscription" className="font-semibold underline underline-offset-2">go Premium</Link> to keep up to {bank.data.premiumLimit.toLocaleString('en')}.</> : '.'}
        </div>
      )}

      {bank.data && words.length === 0 && (
        <Card className="space-y-2 px-6 py-10 text-center">
          <img src="/danfe.svg" alt="" className="danfe-wait mx-auto h-28" />
          <h2 className="font-display text-lg font-semibold">No words yet</h2>
          <p className="mx-auto max-w-md text-sm text-muted-foreground">
            {HOW_TO_SAVE[language]} You can also add a word yourself. Saved words come back for review the next day.
          </p>
        </Card>
      )}

      {words.length > 0 && (
        <>
          <Hero
            title={due.length ? `${due.length} ${due.length === 1 ? 'word' : 'words'} to review` : 'Nothing to review today'}
            text="Words you know come back later; words you forget come back the next day."
            action={due.length > 0 && <HeroButton onClick={() => setSession(due)}><RotateCcw className="h-5 w-5" /> Start review</HeroButton>}
          >
            <p className="flex items-center gap-1.5 text-sm font-semibold">
              <CheckCircle2 className="h-4 w-4 text-emerald-300" /> {words.filter(w => w.box === TOP_BOX).length} of {words.length} known well
            </p>
          </Hero>

          <Input type="search" value={search} onChange={e => setSearch(e.target.value)} placeholder="Search your words" aria-label="Search your words" className="h-11 text-sm" />

          {shown.length === 0 ? (
            <p className="py-6 text-center text-sm text-muted-foreground">No saved word matches “{search.trim()}”.</p>
          ) : (
            <ul className="divide-y divide-border overflow-hidden rounded-2xl border border-border bg-card">
              {shown.map(word => (
                <WordRow key={word.id} word={word} language={language} onEdit={() => setEditing(word)} />
              ))}
            </ul>
          )}
        </>
      )}

      {editing && <WordDialog word={editing === 'new' ? null : editing} language={language} onClose={() => setEditing(null)} />}
    </div>
  );
}

/** Adds a word, or edits or deletes a saved one. */
function WordDialog({ word, language, onClose }: { word: VocabWord | null; language: ScriptLanguage; onClose: () => void }) {
  const toast = useToast();
  const { add, update, remove } = useVocab(language);
  const [form, setForm] = useState<NewWord>(word ?? { word: '', reading: '', meaning: '', example: '' });
  const busy = add.isPending || update.isPending || remove.isPending;
  const failed = (error: unknown) => toast.error('That did not work', errorMessage(error));
  const field = (name: keyof NewWord) => ({
    id: `vocab-${name}`,
    value: form[name],
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setForm(f => ({ ...f, [name]: e.target.value })),
  });

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (word) {
      update.mutate({ ...form, id: word.id }, { onSuccess: onClose, onError: failed });
      return;
    }
    add.mutate(form, {
      onSuccess: ({ created }) => {
        if (!created) toast.info('You already saved this word', 'Edit it in your list to change its meaning.');
        onClose();
      },
      onError: failed,
    });
  };

  return (
    <Dialog open onOpenChange={open => { if (!open) onClose(); }}>
      <DialogContent className="max-w-md">
        <DialogTitle>{word ? 'Edit word' : 'Add a word'}</DialogTitle>
        <DialogDescription>Write the meaning in any language you like.</DialogDescription>
        <form onSubmit={submit} className="space-y-4">
          <Field label={`${LANGUAGE_NAME[language]} word`} name="word">
            <Input {...field('word')} lang={language} required maxLength={200} disabled={!!word} autoComplete="off" className="h-10 text-sm" />
          </Field>
          {language !== 'en' && (
            <Field label="Pronunciation (optional)" name="reading">
              <Input {...field('reading')} maxLength={200} autoComplete="off" className="h-10 text-sm" />
            </Field>
          )}
          <Field label="Meaning" name="meaning">
            <Textarea {...field('meaning')} required maxLength={MAX_NOTE} rows={2} />
          </Field>
          <Field label="Example sentence (optional)" name="example">
            <Textarea {...field('example')} lang={language} maxLength={MAX_NOTE} rows={2} />
          </Field>
          <div className="flex items-center justify-between gap-3">
            {word ? (
              <Button type="button" variant="ghost" disabled={busy} className="gap-2 text-rose-600" onClick={() => remove.mutate(word.id, { onSuccess: onClose, onError: failed })}>
                <Trash2 className="h-4 w-4" /> Delete
              </Button>
            ) : <span />}
            <Button type="submit" disabled={busy} className="rounded-full px-6">Save</Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function Field({ label, name, children }: { label: string; name: string; children: React.ReactNode }) {
  return (
    <div className="space-y-1.5">
      <label htmlFor={`vocab-${name}`} className="text-sm font-medium text-foreground">{label}</label>
      {children}
    </div>
  );
}

/** The saved words due today, each answer moving a word along its schedule. */
function Review({ words, language, onClose }: { words: VocabWord[]; language: ScriptLanguage; onClose: () => void }) {
  const toast = useToast();
  const { review } = useVocab(language);
  return (
    <WordCards
      words={words}
      language={language}
      busy={review.isPending}
      doneTitle="Review complete!"
      onAnswer={(word, known, next) =>
        review.mutate({ id: word.id, known }, {
          onSuccess: next,
          onError: error => toast.error('Could not save your answer', errorMessage(error)),
        })
      }
      onClose={onClose}
    />
  );
}
