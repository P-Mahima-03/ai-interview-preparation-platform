import { QuestionSetBuilder } from "@/components/dashboard/QuestionSetBuilder";
import { RecallPractice } from "@/components/dashboard/RecallPractice";
import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  Bookmark,
  BookmarkCheck,
  BookOpen,
  CheckCircle2,
  Circle,
  Search,
  FileText,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/use-auth";
import { MasteryPanel } from "@/components/dashboard/MasteryPanel";
import { ReviewQueue } from "@/components/dashboard/ReviewQueue";
import { PageHeader } from "@/components/dashboard/PageHeader";
import { EmptyState } from "@/components/dashboard/EmptyState";
import { StatCard } from "@/components/dashboard/StatCard";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export const Route = createFileRoute("/dashboard/questions")({
  component: QuestionsPage,
});

type Difficulty = "easy" | "medium" | "hard";
type QuestionSort = "newest" | "title-asc" | "title-desc";

type Question = {
  id: string;
  title: string;
  question: string;
  answer: string | null;
  difficulty: Difficulty;
  category_id: string;
  interview_categories: { name: string; slug: string } | null;
};

const PAGE_SIZE = 9;
const RECENTLY_VIEWED_STORAGE_KEY = "recentlyViewedQuestionIds";

function QuestionsPage() {
  const { user } = useAuth();
  const qc = useQueryClient();
  const historyKey = user ? `${RECENTLY_VIEWED_STORAGE_KEY}:${user.id}` : null;
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState<string>("all");
  const [difficulty, setDifficulty] = useState<string>("all");
  const [sort, setSort] = useState<QuestionSort>("newest");
  const [showBookmarkedOnly, setShowBookmarkedOnly] = useState(false);
  const [page, setPage] = useState(1);
  const [active, setActive] = useState<Question | null>(null);
  const [note, setNote] = useState("");
  const [recentlyViewedIds, setRecentlyViewedIds] = useState<string[]>([]);

  useEffect(() => {
    if (!historyKey || typeof window === "undefined") return;
    setRecentlyViewedIds([]);

    try {
      const storedIds = window.localStorage.getItem(historyKey);
      if (storedIds) {
        const parsed: unknown = JSON.parse(storedIds);
        if (Array.isArray(parsed)) {
          setRecentlyViewedIds(
            Array.from(new Set(parsed.filter((id): id is string => typeof id === "string"))).slice(
              0,
              5,
            ),
          );
        } else {
          console.warn("Recently viewed question history is not a valid list.");
        }
      }
    } catch (error) {
      console.warn("Unable to load recently viewed question history.", error);
    }
  }, [historyKey]);

  const { data: categories } = useQuery({
    queryKey: ["categories"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("interview_categories")
        .select("id, name, slug")
        .order("name");
      if (error) throw error;
      return data ?? [];
    },
  });

  const {
    data: questions,
    isLoading: questionsLoading,
    isError: questionsError,
    refetch: retryQuestions,
  } = useQuery({
    queryKey: ["questions"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("questions")
        .select(
          "id, title, question, answer, difficulty, category_id, interview_categories(name, slug)",
        )
        .order("created_at", { ascending: false });
      if (error) throw error;
      return (data ?? []) as Question[];
    },
  });

  const { data: bookmarks } = useQuery({
    queryKey: ["bookmarks", user?.id],
    enabled: !!user,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("bookmarks")
        .select("question_id")
        .eq("user_id", user!.id);
      if (error) throw error;
      return new Set((data ?? []).map((b) => b.question_id));
    },
  });

  const { data: progress, isLoading: progressLoading } = useQuery({
    queryKey: ["progress", user?.id],
    enabled: !!user,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("progress")
        .select("question_id, completed, notes")
        .eq("user_id", user!.id);
      if (error) throw error;
      const map = new Map<string, { completed: boolean; notes: string | null }>();
      (data ?? []).forEach((p) =>
        map.set(p.question_id, { completed: p.completed, notes: p.notes }),
      );
      return map;
    },
  });

  const totalQuestions = questions?.length ?? 0;
  const categoryQuestionCounts = useMemo(() => {
    const counts = new Map<string, number>();
    (questions ?? []).forEach((question) => {
      counts.set(question.category_id, (counts.get(question.category_id) ?? 0) + 1);
    });
    return counts;
  }, [questions]);
  const difficultyQuestionCounts = useMemo(() => {
    const counts: Record<Difficulty, number> = { easy: 0, medium: 0, hard: 0 };
    (questions ?? []).forEach((question) => {
      counts[question.difficulty] += 1;
    });
    return counts;
  }, [questions]);
  const bookmarkedCount = bookmarks?.size ?? 0;
  const completedQuestions = progress
    ? Array.from(progress.values()).filter((item) => item.completed).length
    : 0;
  const statsLoading = questionsLoading || progressLoading;

  const filtered = useMemo(() => {
    if (!questions) return [];
    return questions.filter((q) => {
      if (category !== "all" && q.category_id !== category) return false;
      if (difficulty !== "all" && q.difficulty !== difficulty) return false;
      if (showBookmarkedOnly && !bookmarks?.has(q.id)) return false;
      if (search) {
        const s = search.trim().toLowerCase();
        if (!q.title.toLowerCase().includes(s) && !q.question.toLowerCase().includes(s))
          return false;
      }
      return true;
    });
  }, [questions, category, difficulty, search, showBookmarkedOnly, bookmarks]);

  const matchingBookmarkedCount = useMemo(
    () => filtered.filter((q) => bookmarks?.has(q.id)).length,
    [filtered, bookmarks],
  );
  const sortedQuestions = useMemo(() => {
    const sorted = [...filtered];
    if (sort === "title-asc") {
      sorted.sort((a, b) => a.title.localeCompare(b.title, undefined, { sensitivity: "base" }));
    } else if (sort === "title-desc") {
      sorted.sort((a, b) => b.title.localeCompare(a.title, undefined, { sensitivity: "base" }));
    }
    return sorted;
  }, [filtered, sort]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  useEffect(() => {
    if (page !== currentPage) setPage(currentPage);
  }, [page, currentPage]);
  const pageItems = sortedQuestions.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);
  const difficultyFilters = [
    { value: "all", label: "All", count: totalQuestions },
    { value: "easy", label: "Easy", count: difficultyQuestionCounts.easy },
    { value: "medium", label: "Medium", count: difficultyQuestionCounts.medium },
    { value: "hard", label: "Hard", count: difficultyQuestionCounts.hard },
  ];
  const recentlyViewedQuestions = useMemo(() => {
    if (!questions) return [];

    const questionsById = new Map<string, Question>();
    questions.forEach((question) => questionsById.set(question.id, question));
    return recentlyViewedIds.flatMap((id) => {
      const question = questionsById.get(id);
      return question ? [question] : [];
    });
  }, [questions, recentlyViewedIds]);

  async function toggleBookmark(q: Question) {
    if (!user) return;
    const isBookmarked = bookmarks?.has(q.id);
    const { error } = isBookmarked
      ? await supabase.from("bookmarks").delete().eq("user_id", user.id).eq("question_id", q.id)
      : await supabase
          .from("bookmarks")
          .upsert(
            { user_id: user.id, question_id: q.id },
            { onConflict: "user_id,question_id", ignoreDuplicates: true },
          );
    if (error) {
      toast.error(error.message);
      return;
    }
    qc.invalidateQueries({ queryKey: ["bookmarks", user.id] });
  }

  async function toggleComplete(q: Question) {
    if (!user) return;
    const existing = progress?.get(q.id);
    const completed = !existing?.completed;
    const { error } = await supabase.from("progress").upsert(
      {
        user_id: user.id,
        question_id: q.id,
        completed,
        completed_at: completed ? new Date().toISOString() : null,
        notes: existing?.notes ?? null,
      },
      { onConflict: "user_id,question_id" },
    );
    if (error) {
      toast.error(error.message);
      return;
    }
    qc.invalidateQueries({ queryKey: ["weekly-activity", user.id] });
    qc.invalidateQueries({ queryKey: ["progress", user.id] });
    qc.invalidateQueries({ queryKey: ["progress-count", user.id] });
    toast.success(completed ? "Marked completed" : "Marked incomplete");
  }

  async function saveNote() {
    if (!user || !active) return;
    const existing = progress?.get(active.id);
    const { error } = await supabase.from("progress").upsert(
      {
        user_id: user.id,
        question_id: active.id,
        completed: existing?.completed ?? false,
        notes: note.trim(),
      },
      { onConflict: "user_id,question_id" },
    );
    qc.invalidateQueries({ queryKey: ["progress", user.id] });
    if (error) {
      toast.error(error.message);
      return;
    }
    toast.success("Notes saved");
  }

  function openQuestion(q: Question) {
    setActive(q);
    setNote(progress?.get(q.id)?.notes ?? "");
    const next = [q.id, ...recentlyViewedIds.filter((id) => id !== q.id)].slice(0, 5);
    setRecentlyViewedIds(next);
    try {
      if (historyKey) localStorage.setItem(historyKey, JSON.stringify(next));
    } catch {
      /* storage unavailable */
    }
  }

  return (
    <div>
      <PageHeader
        title="Question Bank"
        description="Browse, bookmark, and conquer questions across every category."
        crumbs={[{ label: "Questions" }]}
      />

      {questionsError && (
        <div role="alert" className="mb-4 text-destructive">
          Unable to load questions.{" "}
          <Button variant="outline" onClick={() => void retryQuestions()}>
            Retry
          </Button>
        </div>
      )}
      {questions && categories && progress && (
        <MasteryPanel
          questions={questions}
          categories={categories}
          completed={new Set([...progress].filter(([, v]) => v.completed).map(([id]) => id))}
          onSelect={(id) => {
            setCategory(id);
            setDifficulty("all");
            setSearch("");
            setShowBookmarkedOnly(false);
            setPage(1);
          }}
        />
      )}
      {questions && <QuestionSetBuilder questions={questions} />}
      {questions && <RecallPractice cards={questions} />}
      {user && questions && <ReviewQueue key={user.id} userId={user.id} questions={questions} />}
      <div className="mb-6 grid gap-4 sm:grid-cols-3">
        <StatCard
          label="Total Questions"
          value={questionsLoading ? "—" : totalQuestions}
          icon={BookOpen}
          tone="primary"
        />
        <StatCard
          label="Completed Questions"
          value={progressLoading ? "—" : completedQuestions}
          icon={CheckCircle2}
          tone="success"
        />
        <StatCard
          label="Remaining Questions"
          value={statsLoading ? "—" : totalQuestions - completedQuestions}
          icon={Circle}
        />
      </div>

      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Search by title or content…"
            className="pl-9 pr-9"
          />
          {search && (
            <button
              type="button"
              onClick={() => {
                setSearch("");
                setPage(1);
              }}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              aria-label="Clear search"
              title="Clear search"
            >
              <X className="size-4" />
            </button>
          )}
        </div>
        <Select
          value={category}
          onValueChange={(v) => {
            setCategory(v);
            setPage(1);
          }}
        >
          <SelectTrigger className="w-full sm:w-48">
            <SelectValue placeholder="Category" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All categories ({totalQuestions})</SelectItem>
            {categories?.map((c) => (
              <SelectItem key={c.id} value={c.id}>
                {c.name} ({categoryQuestionCounts.get(c.id) ?? 0})
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select
          value={difficulty}
          onValueChange={(v) => {
            setDifficulty(v);
            setPage(1);
          }}
        >
          <SelectTrigger className="w-full sm:w-40">
            <SelectValue placeholder="Difficulty" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All levels ({totalQuestions})</SelectItem>
            <SelectItem value="easy">Easy ({difficultyQuestionCounts.easy})</SelectItem>
            <SelectItem value="medium">Medium ({difficultyQuestionCounts.medium})</SelectItem>
            <SelectItem value="hard">Hard ({difficultyQuestionCounts.hard})</SelectItem>
          </SelectContent>
        </Select>
        <Select
          value={sort}
          onValueChange={(v) => {
            if (v === "newest" || v === "title-asc" || v === "title-desc") {
              setSort(v);
              setPage(1);
            }
          }}
        >
          <SelectTrigger className="w-full sm:w-44">
            <SelectValue placeholder="Sort by" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="newest">Newest First</SelectItem>
            <SelectItem value="title-asc">Title (A–Z)</SelectItem>
            <SelectItem value="title-desc">Title (Z–A)</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div
        className="mt-3 flex flex-wrap items-center gap-2"
        role="group"
        aria-label="Filter by difficulty"
      >
        {difficultyFilters.map(({ value, label, count }) => (
          <Button
            key={value}
            type="button"
            size="sm"
            variant={difficulty === value ? "default" : "outline"}
            className="h-8 rounded-full px-3"
            aria-pressed={difficulty === value}
            onClick={() => {
              setDifficulty(value);
              setPage(1);
            }}
          >
            {label} ({count})
          </Button>
        ))}
      </div>

      <div className="mt-3 flex items-center gap-2">
        <Checkbox
          id="bookmarked-only"
          checked={showBookmarkedOnly}
          onCheckedChange={(checked) => {
            setShowBookmarkedOnly(checked === true);
            setPage(1);
          }}
        />
        <Label
          htmlFor="bookmarked-only"
          className="cursor-pointer text-xs text-muted-foreground sm:text-sm"
        >
          Bookmarked only
        </Label>
      </div>

      {!questionsLoading && (
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground sm:text-sm">
          <span>
            Showing {filtered.length} of {totalQuestions} questions
          </span>
          <span>Bookmarked in results: {matchingBookmarkedCount}</span>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-primary/20 bg-primary/5 px-2.5 py-1 font-medium text-primary">
            <Bookmark className="size-3.5" aria-hidden="true" />
            Bookmarked: {bookmarkedCount}
          </span>
        </div>
      )}

      {recentlyViewedQuestions.length > 0 && (
        <section className="mt-5 rounded-2xl border border-border bg-card p-4">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Recently Viewed
          </h2>
          <div className="mt-2 flex flex-wrap gap-2">
            {recentlyViewedQuestions.map((q) => (
              <Button
                key={q.id}
                type="button"
                size="sm"
                variant="outline"
                className="max-w-full justify-start text-left"
                title={q.title}
                aria-label={`Open recently viewed question: ${q.title}`}
                onClick={() => openQuestion(q)}
              >
                {q.title}
              </Button>
            ))}
          </div>
        </section>
      )}

      <div className="mt-6">
        {questionsLoading ? (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <Skeleton key={i} className="h-44 w-full rounded-2xl" />
            ))}
          </div>
        ) : pageItems.length === 0 ? (
          <EmptyState
            icon={Search}
            title="No questions match"
            description="Try a different search or clear your filters."
            action={
              <Button
                variant="outline"
                onClick={() => {
                  setSearch("");
                  setCategory("all");
                  setDifficulty("all");
                  setShowBookmarkedOnly(false);
                  setPage(1);
                }}
              >
                Clear filters
              </Button>
            }
          />
        ) : (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {pageItems.map((q) => {
              const isCompleted = progress?.get(q.id)?.completed;
              const isBookmarked = bookmarks?.has(q.id);
              return (
                <article
                  key={q.id}
                  className="group flex flex-col rounded-2xl border border-border bg-card p-5 transition-all hover:-translate-y-0.5 hover:border-primary/30 hover:shadow-elegant"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-md bg-primary/10 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-primary">
                        {q.interview_categories?.name ?? "General"}
                      </span>
                      <DifficultyPill level={q.difficulty} />
                    </div>
                    <button
                      onClick={() => toggleBookmark(q)}
                      className="text-muted-foreground transition-colors hover:text-primary"
                      aria-label="Bookmark"
                    >
                      {isBookmarked ? (
                        <BookmarkCheck className="size-4 text-primary" />
                      ) : (
                        <Bookmark className="size-4" />
                      )}
                    </button>
                  </div>
                  <h3 className="mt-4 line-clamp-2 text-base font-bold leading-snug">{q.title}</h3>
                  <p className="mt-2 line-clamp-2 flex-1 text-sm text-muted-foreground">
                    {q.question}
                  </p>
                  <div className="mt-4 flex items-center gap-2">
                    <Button
                      size="sm"
                      variant="outline"
                      className="flex-1"
                      onClick={() => openQuestion(q)}
                    >
                      <FileText className="mr-1.5 size-3.5" /> View
                    </Button>
                    <Button
                      size="sm"
                      variant={isCompleted ? "default" : "secondary"}
                      onClick={() => toggleComplete(q)}
                      className={
                        isCompleted ? "bg-success text-success-foreground hover:bg-success/90" : ""
                      }
                    >
                      {isCompleted ? (
                        <CheckCircle2 className="size-4" />
                      ) : (
                        <Circle className="size-4" />
                      )}
                    </Button>
                  </div>
                </article>
              );
            })}
          </div>
        )}

        {filtered.length > PAGE_SIZE && (
          <div className="mt-8 flex items-center justify-between text-sm">
            <span className="text-muted-foreground">
              Page {page} of {totalPages} · {filtered.length} questions
            </span>
            <div className="flex gap-2">
              <Button
                size="sm"
                variant="outline"
                disabled={page === 1}
                onClick={() => setPage(page - 1)}
              >
                Previous
              </Button>
              <Button
                size="sm"
                variant="outline"
                disabled={page >= totalPages}
                onClick={() => setPage(page + 1)}
              >
                Next
              </Button>
            </div>
          </div>
        )}
      </div>

      <Dialog open={!!active} onOpenChange={(o) => !o && setActive(null)}>
        <DialogContent className="max-w-2xl">
          {active && (
            <>
              <DialogHeader>
                <div className="mb-3 flex flex-wrap items-center gap-2">
                  <span className="rounded-md bg-primary/10 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-primary">
                    {active.interview_categories?.name ?? "General"}
                  </span>
                  <DifficultyPill level={active.difficulty} />
                </div>
                <DialogTitle className="text-xl">{active.title}</DialogTitle>
                <DialogDescription className="whitespace-pre-wrap text-left text-sm leading-relaxed text-foreground/90">
                  {active.question}
                </DialogDescription>
              </DialogHeader>
              {active.answer && (
                <div className="rounded-xl border border-border bg-secondary/40 p-4">
                  <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                    Sample Answer
                  </p>
                  <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed">
                    {active.answer}
                  </p>
                </div>
              )}
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                  Your Notes
                </p>
                <Textarea
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="Jot down your approach, time complexity, mistakes…"
                  className="mt-2 min-h-[120px]"
                />
                <p className="mt-1 text-xs text-muted-foreground">{note.length} characters</p>
                <div className="mt-3 flex justify-end gap-2">
                  <Button variant="ghost" size="sm" onClick={() => setActive(null)}>
                    <X className="mr-1 size-4" /> Close
                  </Button>
                  <Button size="sm" onClick={saveNote} className="bg-brand-gradient text-white">
                    Save notes
                  </Button>
                </div>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

function DifficultyPill({ level }: { level: Difficulty }) {
  const cls =
    level === "easy"
      ? "bg-success/15 text-success"
      : level === "medium"
        ? "bg-warning/15 text-warning-foreground"
        : "bg-destructive/15 text-destructive";
  return (
    <span
      className={`rounded-md px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ${cls}`}
    >
      {level}
    </span>
  );
}
