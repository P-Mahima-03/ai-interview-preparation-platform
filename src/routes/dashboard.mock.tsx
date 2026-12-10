import { SelfAssessment } from "@/components/dashboard/SelfAssessment";
import { ReadinessChecklist } from "@/components/dashboard/ReadinessChecklist";
import { createFileRoute } from "@tanstack/react-router";
import { useCallback, useEffect, useRef, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  PlayCircle,
  Printer,
  Timer,
  ChevronLeft,
  ChevronRight,
  StopCircle,
  Sparkles,
  RotateCcw,
  Brain,
  MessageCircle,
  Target,
  TrendingUp,
} from "lucide-react";
import { sampleQuestions } from "@/lib/interview-sampling";
import { generateFeedback, type MockFeedback } from "@/lib/interview-feedback";
import { csvCell } from "@/lib/interview-csv";
import { formatInterviewTime } from "@/lib/mock-interview-utils";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/use-auth";
import { RehearsalPanel } from "@/components/dashboard/RehearsalPanel";
import { AnswerWorkshop } from "@/components/dashboard/AnswerWorkshop";
import { PageHeader } from "@/components/dashboard/PageHeader";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Progress } from "@/components/ui/progress";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export const Route = createFileRoute("/dashboard/mock")({
  component: MockInterviewPage,
});

type Question = {
  id: string;
  title: string;
  question: string;
  difficulty: "easy" | "medium" | "hard";
  interview_categories: { name: string } | null;
};

type Stage = "setup" | "active" | "result";

const TOTAL_QUESTIONS = 5;
const SECONDS_PER_QUESTION = 120;

function MockInterviewPage() {
  const { user } = useAuth();
  const qc = useQueryClient();
  const finishing = useRef(false);
  const [stage, setStage] = useState<Stage>("setup");
  const [category, setCategory] = useState<string>("any");
  const [difficulty, setDifficulty] = useState<string>("any");
  const [historyDifficulty, setHistoryDifficulty] = useState("all");
  const [scoreGoal, setScoreGoal] = useState(80);
  const [historyDateRange, setHistoryDateRange] = useState("all");
  const [questions, setQuestions] = useState<Question[]>([]);
  const [idx, setIdx] = useState(0);
  const [answers, setAnswers] = useState<string[]>([]);
  const [elapsed, setElapsed] = useState(0);
  const [feedback, setFeedback] = useState<MockFeedback | null>(null);
  const [questionElapsed, setQuestionElapsed] = useState(0);
  const [markedForReview, setMarkedForReview] = useState<number[]>([]);

  function toggleReview(questionIndex: number) {
    setMarkedForReview((current) =>
      current.includes(questionIndex)
        ? current.filter((item) => item !== questionIndex)
        : [...current, questionIndex],
    );
  }

  const [progressRestored, setProgressRestored] = useState(false);
  const storageKey = user ? `mock-interview-progress:${user.id}` : null;

  const { data: categories } = useQuery({
    queryKey: ["categories"],
    queryFn: async () => {
      const { data } = await supabase
        .from("interview_categories")
        .select("id, name, slug")
        .order("name");
      return data ?? [];
    },
  });

  const {
    data: interviewHistory = [],
    isLoading: historyLoading,
    isError: historyError,
    refetch: retryHistory,
  } = useQuery({
    queryKey: ["mock-interview-history", user?.id],
    enabled: Boolean(user),
    queryFn: async () => {
      const { data, error } = await supabase
        .from("mock_interviews")
        .select(
          "id, difficulty, question_count, completed_at, created_at, duration_minutes, score, feedback(communication_score, technical_score, confidence_score, problem_solving_score, summary)",
        )
        .eq("user_id", user!.id)
        .eq("status", "completed")
        .order("completed_at", { ascending: false, nullsFirst: false })
        .limit(5);

      if (error) throw error;
      return data ?? [];
    },
  });

  const [historySort, setHistorySort] = useState("newest");
  const [historySearch, setHistorySearch] = useState("");

  const { data: interviewAnalytics = [] } = useQuery({
    queryKey: ["mock-interview-analytics", user?.id],
    enabled: Boolean(user),
    queryFn: async () => {
      const { data, error } = await supabase
        .from("mock_interviews")
        .select(
          "score, completed_at, feedback(technical_score, communication_score, confidence_score, problem_solving_score)",
        )
        .eq("user_id", user!.id)
        .eq("status", "completed")
        .order("completed_at", { ascending: true, nullsFirst: false });

      if (error) throw error;
      return data ?? [];
    },
  });

  const filteredInterviewHistory = interviewHistory.filter((session) => {
    const matchesDifficulty =
      historyDifficulty === "all" || session.difficulty === historyDifficulty;
    const sessionDate = new Date(session.completed_at ?? session.created_at).getTime();
    const days = Number(historyDateRange);
    const matchesDate =
      historyDateRange === "all" ||
      (Number.isFinite(sessionDate) && sessionDate >= Date.now() - days * 86400000);
    const searchTerm = historySearch.trim().toLowerCase();
    const feedbackSummary = session.feedback?.[0]?.summary ?? "";
    const searchableText = [session.difficulty, feedbackSummary, session.score]
      .join(" ")
      .toLowerCase();
    const matchesSearch = !searchTerm || searchableText.includes(searchTerm);

    return matchesDifficulty && matchesDate && matchesSearch;
  });

  function exportInterviewHistory() {
    if (filteredInterviewHistory.length === 0) {
      toast.error("No interviews available to export");
      return;
    }

    const headers = [
      "Completed At",
      "Difficulty",
      "Questions",
      "Duration (Minutes)",
      "Overall Score",
      "Technical Score",
      "Communication Score",
      "Confidence Score",
      "Problem Solving Score",
      "Feedback Summary",
    ];

    const escapeCsv = csvCell;

    const rows = [...filteredInterviewHistory]
      .sort((a, b) => {
        const dateA = new Date(a.completed_at ?? a.created_at).getTime();
        const dateB = new Date(b.completed_at ?? b.created_at).getTime();
        return historySort === "newest" ? dateB - dateA : dateA - dateB;
      })
      .map((session) => {
        const report = session.feedback?.[0];

        return [
          session.completed_at ?? session.created_at,
          session.difficulty,
          session.question_count,
          session.duration_minutes ?? 0,
          session.score ?? 0,
          report?.technical_score ?? "",
          report?.communication_score ?? "",
          report?.confidence_score ?? "",
          report?.problem_solving_score ?? "",
          report?.summary ?? "",
        ];
      });

    const csv = [headers, ...rows].map((row) => row.map(escapeCsv).join(",")).join("\r\n");

    const blob = new Blob(["\uFEFF", csv], {
      type: "text/csv;charset=utf-8;",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = `mock-interview-history-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);

    toast.success("Interview history exported successfully");
  }

  useEffect(() => {
    if (!user || !storageKey) return;

    try {
      const saved = sessionStorage.getItem(storageKey);
      if (saved) {
        const progress = JSON.parse(saved);
        const valid =
          progress.stage === "active" &&
          Array.isArray(progress.questions) &&
          progress.questions.length > 0 &&
          progress.questions.every(
            (q: Question) =>
              q &&
              typeof q.id === "string" &&
              typeof q.title === "string" &&
              typeof q.question === "string",
          ) &&
          Array.isArray(progress.answers) &&
          progress.answers.length === progress.questions.length &&
          progress.answers.every((a: unknown) => typeof a === "string") &&
          Number.isInteger(progress.idx) &&
          progress.idx >= 0 &&
          progress.idx < progress.questions.length &&
          Number.isFinite(progress.elapsed) &&
          progress.elapsed >= 0 &&
          Number.isFinite(progress.questionElapsed) &&
          progress.questionElapsed >= 0 &&
          typeof progress.category === "string" &&
          typeof progress.difficulty === "string";

        if (valid) {
          setQuestions(progress.questions);
          setAnswers(progress.answers);
          setIdx(progress.idx);
          setElapsed(progress.elapsed);
          setQuestionElapsed(Math.min(SECONDS_PER_QUESTION, progress.questionElapsed));
          setCategory(progress.category);
          setDifficulty(progress.difficulty);
          setStage("active");
          toast.success("Your previous interview progress was restored.");
        } else {
          sessionStorage.removeItem(storageKey);
        }
      }
    } catch {
      // Storage can be disabled by browser policy. Continue without restoration.
    }

    setProgressRestored(true);
  }, [user, storageKey]);

  useEffect(() => {
    if (!progressRestored || stage !== "active" || !storageKey) return;
    try {
      sessionStorage.setItem(
        storageKey,
        JSON.stringify({
          stage,
          questions,
          answers,
          idx,
          elapsed,
          questionElapsed,
          category,
          difficulty,
        }),
      );
    } catch {
      /* storage unavailable */
    }
  }, [
    progressRestored,
    stage,
    storageKey,
    questions,
    answers,
    idx,
    elapsed,
    questionElapsed,
    category,
    difficulty,
  ]);

  useEffect(() => {
    if (stage !== "active") return;
    const t = window.setInterval(() => setElapsed((e) => e + 1), 1000);
    return () => window.clearInterval(t);
  }, [stage]);

  useEffect(() => {
    if (stage !== "active") return;
    const timer = window.setInterval(() => setQuestionElapsed((seconds) => seconds + 1), 1000);
    return () => window.clearInterval(timer);
  }, [stage, idx]);

  async function startInterview() {
    if (!user) return;

    let query = supabase
      .from("questions")
      .select("id, title, question, difficulty, interview_categories(name)")
      .limit(40);

    if (category !== "any") query = query.eq("category_id", category);
    if (difficulty !== "any") query = query.eq("difficulty", difficulty as Question["difficulty"]);

    const { data, error } = await query;

    if (error || !data || data.length === 0) {
      toast.error("No questions found for that filter.");
      return;
    }

    // Shuffle and take TOTAL_QUESTIONS
    const shuffled = sampleQuestions(data, TOTAL_QUESTIONS);
    finishing.current = false;

    setQuestions(shuffled as Question[]);
    setAnswers(new Array(shuffled.length).fill(""));
    setIdx(0);
    setElapsed(0);
    setQuestionElapsed(0);
    setMarkedForReview([]);
    setStage("active");
  }

  const endInterview = useCallback(async () => {
    if (!user || questions.length === 0) {
      setStage("setup");
      return;
    }

    if (finishing.current) return;
    finishing.current = true;
    const generated = generateFeedback(answers);
    setFeedback(generated);
    setStage("result");
    if (storageKey) {
      try {
        sessionStorage.removeItem(storageKey);
      } catch {
        /* storage unavailable */
      }
    }

    // Persist mock + feedback (RLS-friendly: user inserts own rows)
    try {
      const { data: mock, error: mockErr } = await supabase
        .from("mock_interviews")
        .insert({
          user_id: user.id,
          category_id: category === "any" ? null : category,
          difficulty: difficulty === "any" ? "medium" : (difficulty as Question["difficulty"]),
          question_count: questions.length,
          duration_minutes: Math.max(1, Math.round(elapsed / 60)),
          status: "completed",
          completed_at: new Date().toISOString(),
          score: generated.overall,
        })
        .select("id")
        .single();

      if (mockErr) throw mockErr;

      const { error: feedbackError } = await supabase.from("feedback").insert({
        user_id: user.id,
        mock_interview_id: mock.id,
        communication_score: generated.communication,
        technical_score: generated.technical,
        confidence_score: generated.confidence,
        problem_solving_score: generated.problemSolving,
        overall_rating: generated.overall,
        strengths: generated.strengths,
        weaknesses: generated.weaknesses,
        suggestions: generated.suggestions,
        summary: generated.summary,
      });
      if (feedbackError) throw feedbackError;
      void qc.invalidateQueries({ queryKey: ["mock-interview-history", user.id] });
      void qc.invalidateQueries({ queryKey: ["mock-interview-analytics", user.id] });
      void qc.invalidateQueries({ queryKey: ["last-mock", user.id] });
      void qc.invalidateQueries({ queryKey: ["weekly-activity", user.id] });
    } catch (e) {
      console.error(e);
      toast.error("Your result is visible, but saving the full interview failed.");
    }
  }, [user, questions, answers, difficulty, category, elapsed, storageKey, qc]);

  useEffect(() => {
    if (stage !== "active" || questionElapsed < SECONDS_PER_QUESTION) return;
    if (idx < questions.length - 1) {
      setIdx((current) => current + 1);
      setQuestionElapsed(0);
    } else {
      void endInterview();
    }
  }, [stage, questionElapsed, idx, questions.length, endInterview]);

  function resetAll() {
    finishing.current = false;
    setStage("setup");
    setQuestions([]);
    setAnswers([]);
    setIdx(0);
    setElapsed(0);
    setQuestionElapsed(0);
    setFeedback(null);
    setMarkedForReview([]);
    if (storageKey) {
      try {
        sessionStorage.removeItem(storageKey);
      } catch {
        /* storage unavailable */
      }
    }
  }

  const completedScores = interviewAnalytics
    .map((session) => session.score)
    .filter((score): score is number => typeof score === "number");

  const averageOverallScore = completedScores.length
    ? Math.round(
        completedScores.reduce((total, score) => total + score, 0) / completedScores.length,
      )
    : 0;

  const feedbackEntries = interviewAnalytics.flatMap((session) => session.feedback ?? []);

  const getAverageFeedbackScore = (scores: number[]) =>
    scores.length
      ? Math.round(scores.reduce((total, score) => total + score, 0) / scores.length)
      : 0;

  const averageTechnicalScore = getAverageFeedbackScore(
    feedbackEntries.map((item) => item.technical_score),
  );
  const averageCommunicationScore = getAverageFeedbackScore(
    feedbackEntries.map((item) => item.communication_score),
  );
  const averageConfidenceScore = getAverageFeedbackScore(
    feedbackEntries.map((item) => item.confidence_score),
  );
  const averageProblemSolvingScore = getAverageFeedbackScore(
    feedbackEntries.map((item) => item.problem_solving_score),
  );

  return (
    <div>
      <PageHeader
        title="Mock Interview"
        description="Simulate a real interview with random questions, a live timer, and instant practice feedback."
        crumbs={[{ label: "Mock Interview" }]}
      />

      {stage === "setup" && user && <ReadinessChecklist key={user.id} userId={user.id} />}
      {stage === "setup" && <SelfAssessment />}
      {stage === "setup" && <RehearsalPanel />}
      {stage === "setup" && <AnswerWorkshop />}
      {historyError && (
        <p role="alert" className="mb-3 text-destructive">
          Interview history could not load.{" "}
          <Button variant="outline" onClick={() => void retryHistory()}>
            Retry
          </Button>
        </p>
      )}
      <section className="mb-6 space-y-4 rounded-2xl border border-border bg-card p-5">
        <div className="flex items-center gap-2">
          <TrendingUp className="h-5 w-5 text-primary" />
          <div>
            <h2 className="text-lg font-bold">Performance Analytics</h2>
            <p className="text-sm text-muted-foreground">
              Your overall progress across completed mock interviews.
            </p>
          </div>
        </div>

        {interviewAnalytics.length === 0 ? (
          <p className="rounded-xl border border-dashed border-border p-5 text-center text-sm text-muted-foreground">
            Complete a mock interview to see your performance analytics.
          </p>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {[
              {
                label: "Completed Interviews",
                value: interviewAnalytics.length,
                suffix: "",
              },
              {
                label: "Average Overall Score",
                value: averageOverallScore,
                suffix: "/100",
              },
              {
                label: "Technical Skills",
                value: averageTechnicalScore,
                suffix: "/10",
              },
              {
                label: "Communication",
                value: averageCommunicationScore,
                suffix: "/10",
              },
              {
                label: "Confidence",
                value: averageConfidenceScore,
                suffix: "/10",
              },
              {
                label: "Problem Solving",
                value: averageProblemSolvingScore,
                suffix: "/10",
              },
            ].map((metric) => (
              <div key={metric.label} className="rounded-xl border border-border bg-background p-4">
                <p className="text-sm text-muted-foreground">{metric.label}</p>
                <p className="mt-2 text-2xl font-bold">
                  {metric.value}
                  <span className="ml-1 text-sm font-normal text-muted-foreground">
                    {metric.suffix}
                  </span>
                </p>
              </div>
            ))}
          </div>
        )}
      </section>

      <section className="mb-6 space-y-4 rounded-2xl border border-border bg-card p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-lg font-bold">Recent Mock Interviews</h2>
            <p className="text-sm text-muted-foreground">
              Your latest completed interview sessions.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <input
              type="search"
              value={historySearch}
              onChange={(event) => setHistorySearch(event.target.value)}
              placeholder="Search history..."
              className="h-9 w-full rounded-md border border-border bg-background px-3 text-sm sm:w-48"
              aria-label="Search interview history"
            />
            <Button
              type="button"
              size="sm"
              variant="ghost"
              onClick={() => setHistorySearch("")}
              disabled={!historySearch}
            >
              Clear
            </Button>
            <Select value={historyDifficulty} onValueChange={setHistoryDifficulty}>
              <SelectTrigger className="w-[145px]">
                <SelectValue placeholder="Difficulty" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All difficulties</SelectItem>
                <SelectItem value="easy">Easy</SelectItem>
                <SelectItem value="medium">Medium</SelectItem>
                <SelectItem value="hard">Hard</SelectItem>
              </SelectContent>
            </Select>
            <Select value={historyDateRange} onValueChange={setHistoryDateRange}>
              <SelectTrigger className="w-[145px]">
                <SelectValue placeholder="Date range" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All time</SelectItem>
                <SelectItem value="7">Last 7 days</SelectItem>
                <SelectItem value="30">Last 30 days</SelectItem>
                <SelectItem value="90">Last 90 days</SelectItem>
              </SelectContent>
            </Select>
            <Select value={historySort} onValueChange={setHistorySort}>
              <SelectTrigger className="h-8 w-36">
                <SelectValue placeholder="Sort by" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="newest">Latest first</SelectItem>
                <SelectItem value="oldest">Oldest first</SelectItem>
              </SelectContent>
            </Select>
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={exportInterviewHistory}
              disabled={historyLoading || filteredInterviewHistory.length === 0}
            >
              Export CSV
            </Button>
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={() => {
                setHistorySearch("");
                setHistoryDifficulty("all");
                setHistoryDateRange("all");
                setHistorySort("newest");
              }}
              disabled={
                !historySearch &&
                historyDifficulty === "all" &&
                historyDateRange === "all" &&
                historySort === "newest"
              }
            >
              Reset filters
            </Button>
            <span className="text-xs font-semibold text-muted-foreground">Last 5 sessions</span>
          </div>
        </div>

        {!historyLoading && filteredInterviewHistory.length > 0 && (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-xl border border-border p-4">
              <p className="text-sm text-muted-foreground">Total sessions</p>
              <p className="mt-1 text-2xl font-bold">{filteredInterviewHistory.length}</p>
            </div>
            <div className="rounded-xl border border-border p-4">
              <p className="text-sm text-muted-foreground">Average score</p>
              <p className="mt-1 text-2xl font-bold">
                {Math.round(
                  filteredInterviewHistory.reduce(
                    (total, session) => total + (session.score ?? 0),
                    0,
                  ) / filteredInterviewHistory.length,
                )}
                <span className="text-sm font-normal text-muted-foreground">/100</span>
              </p>
            </div>
            <div className="rounded-xl border border-border p-4">
              <p className="text-sm text-muted-foreground">Best score</p>
              <p className="mt-1 text-2xl font-bold">
                {Math.max(...filteredInterviewHistory.map((session) => session.score ?? 0))}
                <span className="text-sm font-normal text-muted-foreground">/100</span>
              </p>
            </div>
            <div className="rounded-xl border border-border p-4">
              <p className="text-sm text-muted-foreground">Lowest score</p>
              <p className="mt-1 text-2xl font-bold">
                {Math.min(...filteredInterviewHistory.map((session) => session.score ?? 0))}
                <span className="text-sm font-normal text-muted-foreground">/100</span>
              </p>
            </div>
          </div>
        )}

        {!historyLoading && feedbackEntries.length > 0 && (
          <div className="rounded-xl border border-border p-4">
            <h3 className="mb-3 font-semibold">Performance recommendations</h3>
            {(() => {
              const recommendations = [
                {
                  label: "Technical",
                  value: averageTechnicalScore,
                  tip: "Practice coding problems daily and explain your approach, complexity, and edge cases aloud.",
                },
                {
                  label: "Communication",
                  value: averageCommunicationScore,
                  tip: "Use the STAR method to structure answers and practice explaining ideas clearly.",
                },
                {
                  label: "Confidence",
                  value: averageConfidenceScore,
                  tip: "Practice mock interviews regularly and give concise answers without rushing.",
                },
                {
                  label: "Problem Solving",
                  value: averageProblemSolvingScore,
                  tip: "Break problems into smaller steps and discuss multiple approaches before coding.",
                },
              ];
              const weakest = [...recommendations].sort((a, b) => a.value - b.value)[0];

              return (
                <div className="rounded-lg bg-secondary/50 p-4">
                  <p className="text-sm text-muted-foreground">
                    Focus area: {weakest.label} ({weakest.value}/10)
                  </p>
                  <p className="mt-2 text-sm">{weakest.tip}</p>
                </div>
              );
            })()}
          </div>
        )}

        {!historyLoading && feedbackEntries.length > 0 && (
          <div className="rounded-xl border border-border p-4">
            <h3 className="mb-3 font-semibold">Feedback insights</h3>
            {(() => {
              const metrics = [
                { label: "Technical", value: averageTechnicalScore },
                { label: "Communication", value: averageCommunicationScore },
                { label: "Confidence", value: averageConfidenceScore },
                { label: "Problem Solving", value: averageProblemSolvingScore },
              ];
              const strongest = [...metrics].sort((a, b) => b.value - a.value)[0];
              const improvement = [...metrics].sort((a, b) => a.value - b.value)[0];

              return (
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div className="rounded-lg bg-secondary/50 p-3">
                    <p className="text-sm text-muted-foreground">Strongest skill</p>
                    <p className="mt-1 text-xl font-bold">{strongest.label}</p>
                    <p className="text-xs text-muted-foreground">
                      Average score: {strongest.value}/10
                    </p>
                  </div>
                  <div className="rounded-lg bg-secondary/50 p-3">
                    <p className="text-sm text-muted-foreground">Improvement area</p>
                    <p className="mt-1 text-xl font-bold">{improvement.label}</p>
                    <p className="text-xs text-muted-foreground">
                      Average score: {improvement.value}/10
                    </p>
                  </div>
                </div>
              );
            })()}
          </div>
        )}

        {!historyLoading && filteredInterviewHistory.length > 0 && (
          <div className="rounded-xl border border-border p-4">
            <h3 className="mb-3 font-semibold">Score trend</h3>
            {(() => {
              const sessions = [...filteredInterviewHistory]
                .filter((session) => typeof session.score === "number")
                .sort(
                  (a, b) =>
                    new Date(a.completed_at ?? a.created_at).getTime() -
                    new Date(b.completed_at ?? b.created_at).getTime(),
                );

              return sessions.length ? (
                <div className="flex h-40 items-end gap-3 overflow-x-auto pb-2">
                  {sessions.map((session, index) => (
                    <div
                      key={session.id}
                      className="flex min-w-12 flex-1 flex-col items-center gap-2"
                    >
                      <span className="text-xs font-semibold">{session.score}</span>
                      <div className="flex h-28 w-full items-end rounded-t-md bg-secondary/60">
                        <div
                          className="w-full rounded-t-md bg-primary transition-all"
                          style={{
                            height: `${Math.min(100, Math.max(0, session.score ?? 0))}%`,
                          }}
                        />
                      </div>
                      <span className="text-xs text-muted-foreground">#{index + 1}</span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-muted-foreground">No scored interviews available yet.</p>
              );
            })()}
            <p className="mt-2 text-xs text-muted-foreground">
              Interview scores shown in chronological order
            </p>
          </div>
        )}

        {!historyLoading && filteredInterviewHistory.length > 0 && (
          <div className="rounded-xl border border-border p-4">
            <h3 className="mb-3 font-semibold">Score progress</h3>
            {(() => {
              const recentSessions = [...filteredInterviewHistory].sort(
                (a, b) =>
                  new Date(b.completed_at ?? b.created_at).getTime() -
                  new Date(a.completed_at ?? a.created_at).getTime(),
              );
              const latest = recentSessions[0];
              const previous = recentSessions[1];

              if (!previous) {
                return (
                  <p className="text-sm text-muted-foreground">
                    Complete another interview to track your score progress.
                  </p>
                );
              }

              const latestScore = latest.score ?? 0;
              const previousScore = previous.score ?? 0;
              const change = latestScore - previousScore;

              return (
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                  <div className="rounded-lg bg-secondary/50 p-3">
                    <p className="text-sm text-muted-foreground">Latest score</p>
                    <p className="mt-1 text-2xl font-bold">{latestScore}/100</p>
                  </div>
                  <div className="rounded-lg bg-secondary/50 p-3">
                    <p className="text-sm text-muted-foreground">Previous score</p>
                    <p className="mt-1 text-2xl font-bold">{previousScore}/100</p>
                  </div>
                  <div className="rounded-lg bg-secondary/50 p-3">
                    <p className="text-sm text-muted-foreground">Score change</p>
                    <p
                      className={`mt-1 text-2xl font-bold ${
                        change > 0 ? "text-emerald-600" : change < 0 ? "text-red-600" : ""
                      }`}
                    >
                      {change > 0 ? "+" : ""}
                      {change}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {change > 0
                        ? "Improved from previous interview"
                        : change < 0
                          ? "Lower than previous interview"
                          : "Same score as previous interview"}
                    </p>
                  </div>
                </div>
              );
            })()}
          </div>
        )}

        {!historyLoading && interviewHistory.length > 0 && (
          <div className="rounded-xl border border-border p-4">
            <h3 className="mb-3 font-semibold">Recent Interview Comparison</h3>
            {(() => {
              const sessions = [...interviewHistory].sort(
                (a, b) =>
                  new Date(b.completed_at ?? b.created_at).getTime() -
                  new Date(a.completed_at ?? a.created_at).getTime(),
              );
              const latest = sessions[0];
              const previous = sessions[1];

              if (!previous) {
                return (
                  <p className="text-sm text-muted-foreground">
                    Complete one more interview to compare your sessions.
                  </p>
                );
              }

              const formatDate = (value: string | null) =>
                value ? new Date(value).toLocaleDateString() : "—";

              const metrics = [
                {
                  label: "Score",
                  latest: latest.score == null ? "—" : `${latest.score}/100`,
                  previous: previous.score == null ? "—" : `${previous.score}/100`,
                },
                {
                  label: "Duration",
                  latest: latest.duration_minutes == null ? "—" : `${latest.duration_minutes} min`,
                  previous:
                    previous.duration_minutes == null ? "—" : `${previous.duration_minutes} min`,
                },
                {
                  label: "Difficulty",
                  latest: latest.difficulty ?? "—",
                  previous: previous.difficulty ?? "—",
                },
                {
                  label: "Questions",
                  latest: String(latest.question_count ?? "—"),
                  previous: String(previous.question_count ?? "—"),
                },
                {
                  label: "Completed",
                  latest: formatDate(latest.completed_at ?? latest.created_at),
                  previous: formatDate(previous.completed_at ?? previous.created_at),
                },
              ];

              return (
                <div className="overflow-x-auto">
                  <div className="grid min-w-[320px] grid-cols-3 gap-3 border-b border-border pb-2 text-xs text-muted-foreground">
                    <span>Metric</span>
                    <span>Latest</span>
                    <span>Previous</span>
                  </div>
                  <div className="divide-y divide-border">
                    {metrics.map((metric) => (
                      <div
                        key={metric.label}
                        className="grid min-w-[320px] grid-cols-3 gap-3 py-3 text-sm"
                      >
                        <span className="font-medium text-muted-foreground">{metric.label}</span>
                        <span className="font-semibold">{metric.latest}</span>
                        <span className="text-muted-foreground">{metric.previous}</span>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })()}
          </div>
        )}
        {!historyLoading && filteredInterviewHistory.length > 0 && (
          <div className="rounded-xl border border-border p-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="font-semibold">Score goal tracker</h3>
                <p className="text-sm text-muted-foreground">
                  Track your average score against your target
                </p>
              </div>
              <label className="flex items-center gap-2 text-sm">
                Target
                <input
                  type="number"
                  min={1}
                  max={100}
                  value={scoreGoal}
                  onChange={(event) =>
                    setScoreGoal(Math.min(100, Math.max(1, Number(event.target.value) || 1)))
                  }
                  className="w-20 rounded-md border border-border bg-background px-2 py-1"
                  aria-label="Target score"
                />
                /100
              </label>
            </div>
            {(() => {
              const average = Math.round(
                filteredInterviewHistory.reduce(
                  (total, session) => total + (session.score ?? 0),
                  0,
                ) / filteredInterviewHistory.length,
              );
              const progress = Math.min(100, Math.round((average / scoreGoal) * 100));
              const remaining = Math.max(0, scoreGoal - average);

              return (
                <div className="mt-4 space-y-2">
                  <div className="flex items-center justify-between text-sm">
                    <span>Current average: {average}/100</span>
                    <span className="font-semibold">{progress}% of goal</span>
                  </div>
                  <Progress value={progress} />
                  <p className="text-xs text-muted-foreground">
                    {remaining > 0
                      ? `${remaining} more points needed to reach your goal`
                      : "Goal achieved! Keep up the good work."}
                  </p>
                </div>
              );
            })()}
          </div>
        )}

        {!historyLoading && (
          <div className="rounded-xl border border-border p-4">
            <h3 className="mb-3 font-semibold">Category performance insights</h3>
            {(() => {
              const categoryStats = (categories ?? []).map((item) => ({
                id: item.id,
                name: item.name,
              }));

              return categoryStats.length > 0 ? (
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {categoryStats.map((item) => (
                    <div key={item.id} className="rounded-lg bg-secondary/50 p-3">
                      <p className="font-medium">{item.name}</p>
                      <p className="mt-1 text-xs text-muted-foreground">
                        Available practice category
                      </p>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-muted-foreground">
                  No interview categories available yet.
                </p>
              );
            })()}
          </div>
        )}

        {!historyLoading && filteredInterviewHistory.length > 0 && (
          <div className="rounded-xl border border-border p-4">
            <h3 className="mb-3 font-semibold">Difficulty breakdown</h3>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              {(["easy", "medium", "hard"] as const).map((level) => {
                const sessions = filteredInterviewHistory.filter(
                  (session) => session.difficulty?.toLowerCase() === level,
                );
                const averageScore = sessions.length
                  ? Math.round(
                      sessions.reduce((total, session) => total + (session.score ?? 0), 0) /
                        sessions.length,
                    )
                  : 0;

                return (
                  <div key={level} className="rounded-lg bg-secondary/50 p-3">
                    <p className="text-sm font-medium capitalize">{level}</p>
                    <p className="mt-1 text-xl font-bold">{sessions.length} sessions</p>
                    <p className="text-xs text-muted-foreground">
                      Average score: {sessions.length ? `${averageScore}/100` : "?"}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {!historyLoading && filteredInterviewHistory.length > 0 && (
          <div className="rounded-xl border border-border p-4">
            <h3 className="mb-3 font-semibold">Score distribution</h3>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              {[
                {
                  label: "Excellent (80+)",
                  count: filteredInterviewHistory.filter((session) => (session.score ?? 0) >= 80)
                    .length,
                },
                {
                  label: "Good (60?79)",
                  count: filteredInterviewHistory.filter(
                    (session) => (session.score ?? 0) >= 60 && (session.score ?? 0) < 80,
                  ).length,
                },
                {
                  label: "Needs improvement (<60)",
                  count: filteredInterviewHistory.filter((session) => (session.score ?? 0) < 60)
                    .length,
                },
              ].map((item) => (
                <div key={item.label} className="rounded-lg bg-secondary/50 p-3">
                  <p className="text-sm text-muted-foreground">{item.label}</p>
                  <p className="mt-1 text-xl font-bold">{item.count}</p>
                  <p className="text-xs text-muted-foreground">
                    {Math.round((item.count / filteredInterviewHistory.length) * 100)}% of sessions
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}

        {!historyLoading &&
          filteredInterviewHistory.some(
            (session) =>
              typeof session.duration_minutes === "number" && session.duration_minutes > 0,
          ) && (
            <div className="rounded-xl border border-border p-4">
              <h3 className="mb-3 font-semibold">Interview duration insights</h3>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                {(() => {
                  const durations = filteredInterviewHistory
                    .map((session) => session.duration_minutes)
                    .filter(
                      (duration): duration is number =>
                        typeof duration === "number" && duration > 0,
                    );
                  const totalMinutes = durations.reduce((total, duration) => total + duration, 0);
                  const averageMinutes = Math.round(totalMinutes / durations.length);
                  const longestMinutes = Math.max(...durations);

                  return [
                    { label: "Total practice time", value: `${totalMinutes} min` },
                    { label: "Average duration", value: `${averageMinutes} min` },
                    { label: "Longest interview", value: `${longestMinutes} min` },
                  ].map((item) => (
                    <div key={item.label} className="rounded-lg bg-secondary/50 p-3">
                      <p className="text-sm text-muted-foreground">{item.label}</p>
                      <p className="mt-1 text-xl font-bold">{item.value}</p>
                    </div>
                  ));
                })()}
              </div>
            </div>
          )}

        {!historyLoading && filteredInterviewHistory.length > 0 && (
          <div className="rounded-xl border border-border p-4">
            <h3 className="mb-3 font-semibold">Practice streak</h3>
            {(() => {
              const dates = [
                ...new Set(
                  interviewAnalytics
                    .map((session) => new Date(session.completed_at ?? "").toDateString())
                    .filter((date) => date !== "Invalid Date"),
                ),
              ]
                .map((date) => new Date(date))
                .sort((a, b) => a.getTime() - b.getTime());

              let longestStreak = 0;
              let currentRun = 0;
              let previousDay = 0;

              dates.forEach((date) => {
                const day = new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();
                const difference = previousDay ? Math.round((day - previousDay) / 86400000) : 0;

                currentRun = difference === 1 ? currentRun + 1 : 1;
                longestStreak = Math.max(longestStreak, currentRun);
                previousDay = day;
              });

              const today = new Date();
              const todayStart = new Date(
                today.getFullYear(),
                today.getMonth(),
                today.getDate(),
              ).getTime();
              const lastDay = previousDay ? new Date(previousDay) : null;
              const lastDayStart = lastDay
                ? new Date(lastDay.getFullYear(), lastDay.getMonth(), lastDay.getDate()).getTime()
                : 0;
              const daysSinceLast = lastDayStart
                ? Math.round((todayStart - lastDayStart) / 86400000)
                : Infinity;
              const activeStreak = daysSinceLast <= 1 ? currentRun : 0;

              return (
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div className="rounded-lg bg-secondary/50 p-3">
                    <p className="text-sm text-muted-foreground">Current streak</p>
                    <p className="mt-1 text-2xl font-bold">{activeStreak} days</p>
                  </div>
                  <div className="rounded-lg bg-secondary/50 p-3">
                    <p className="text-sm text-muted-foreground">Longest streak</p>
                    <p className="mt-1 text-2xl font-bold">{longestStreak} days</p>
                  </div>
                </div>
              );
            })()}
          </div>
        )}

        {interviewAnalytics.length > 0 && (
          <div className="rounded-xl border border-border p-4">
            <div className="mb-3 flex items-center justify-between gap-3">
              <div>
                <h3 className="font-semibold">Weekly practice goal</h3>
                <p className="text-sm text-muted-foreground">
                  Complete 5 mock interviews this week
                </p>
              </div>
              <span className="text-sm font-semibold">
                {(() => {
                  const now = new Date();
                  const weekStart = new Date(
                    now.getFullYear(),
                    now.getMonth(),
                    now.getDate() - ((now.getDay() + 6) % 7),
                  );
                  const nextWeek = new Date(weekStart);
                  nextWeek.setDate(weekStart.getDate() + 7);
                  const completed = interviewAnalytics.filter((session) => {
                    if (!session.completed_at) return false;
                    const date = new Date(session.completed_at);
                    return date >= weekStart && date < nextWeek;
                  }).length;
                  return `${completed}/5`;
                })()}
              </span>
            </div>
            {(() => {
              const now = new Date();
              const weekStart = new Date(
                now.getFullYear(),
                now.getMonth(),
                now.getDate() - ((now.getDay() + 6) % 7),
              );
              const nextWeek = new Date(weekStart);
              nextWeek.setDate(weekStart.getDate() + 7);
              const completed = interviewAnalytics.filter((session) => {
                if (!session.completed_at) return false;
                const date = new Date(session.completed_at);
                return date >= weekStart && date < nextWeek;
              }).length;
              return (
                <>
                  <Progress value={Math.min((completed / 5) * 100, 100)} />
                  <p className="mt-2 text-xs text-muted-foreground">
                    {completed >= 5
                      ? "Weekly goal achieved! Great work."
                      : `${5 - completed} more ${5 - completed === 1 ? "interview" : "interviews"} to reach your weekly goal`}
                  </p>
                </>
              );
            })()}
          </div>
        )}

        <div className="rounded-xl border border-border p-4">
          <h3 className="mb-2 font-semibold">Daily practice reminder</h3>
          {(() => {
            const completedDates = interviewAnalytics
              .map((session) => session.completed_at)
              .filter((value): value is string => Boolean(value))
              .map((value) => new Date(value))
              .filter((date) => Number.isFinite(date.getTime()))
              .sort((a, b) => b.getTime() - a.getTime());

            const today = new Date();
            const practicedToday = completedDates.some(
              (date) =>
                date.getFullYear() === today.getFullYear() &&
                date.getMonth() === today.getMonth() &&
                date.getDate() === today.getDate(),
            );
            const lastPractice = completedDates[0];

            return (
              <>
                <p className="text-sm text-muted-foreground">
                  {practicedToday
                    ? "You have completed a mock interview today. Keep the momentum going!"
                    : "You haven't practiced today. Set aside a little time for one mock interview."}
                </p>
                <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                  <span className="text-sm font-medium">
                    {practicedToday ? "Today's practice: Completed" : "Today's practice: Pending"}
                  </span>
                  <span className="text-xs text-muted-foreground">
                    {lastPractice
                      ? `Last practice: ${lastPractice.toLocaleDateString()}`
                      : "No completed interviews yet"}
                  </span>
                </div>
              </>
            );
          })()}
        </div>

        {!historyLoading && filteredInterviewHistory.length > 0 && (
          <div className="rounded-xl border border-border p-4">
            <h3 className="mb-3 font-semibold">Practice trends</h3>
            {(() => {
              const practiceDates = filteredInterviewHistory
                .map((session) => new Date(session.completed_at ?? session.created_at))
                .filter((date) => Number.isFinite(date.getTime()));
              const activeDays = new Set(practiceDates.map((date) => date.toDateString())).size;
              const latestPractice = practiceDates.length
                ? new Date(Math.max(...practiceDates.map((date) => date.getTime())))
                : null;

              return (
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div className="rounded-lg bg-secondary/50 p-3">
                    <p className="text-sm text-muted-foreground">Active practice days</p>
                    <p className="mt-1 text-xl font-bold">{activeDays}</p>
                  </div>
                  <div className="rounded-lg bg-secondary/50 p-3">
                    <p className="text-sm text-muted-foreground">Most recent practice</p>
                    <p className="mt-1 text-xl font-bold">
                      {latestPractice ? latestPractice.toLocaleDateString() : "?"}
                    </p>
                  </div>
                </div>
              );
            })()}
          </div>
        )}

        {historyLoading ? (
          <p className="py-4 text-sm text-muted-foreground">Loading your interview history...</p>
        ) : interviewHistory.length === 0 ? (
          <div className="rounded-xl border border-dashed border-border p-6 text-center">
            <p className="font-medium">No completed interviews yet</p>
            <p className="mt-1 text-sm text-muted-foreground">
              Complete your first mock interview to see your results here.
            </p>
          </div>
        ) : filteredInterviewHistory.length === 0 ? (
          <div className="rounded-xl border border-dashed border-border p-6 text-center">
            <p className="font-medium">No matching interviews</p>
            <p className="mt-1 text-sm text-muted-foreground">
              Try changing the difficulty or date range filters.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {[...filteredInterviewHistory]
              .sort((a, b) => {
                const dateA = new Date(a.completed_at ?? a.created_at).getTime();
                const dateB = new Date(b.completed_at ?? b.created_at).getTime();
                return historySort === "newest" ? dateB - dateA : dateA - dateB;
              })
              .map((session) => {
                const report = session.feedback?.[0];

                return (
                  <article key={session.id} className="rounded-xl border border-border p-4">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <h3 className="font-semibold">Mock Interview</h3>
                        <p className="mt-1 text-xs text-muted-foreground">
                          {session.completed_at
                            ? new Date(session.completed_at).toLocaleString()
                            : new Date(session.created_at).toLocaleString()}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-2xl font-bold">
                          {session.score ?? 0}
                          <span className="text-sm font-normal text-muted-foreground">/100</span>
                        </p>
                        <p className="text-xs text-muted-foreground">Overall score</p>
                      </div>
                    </div>

                    <div className="mt-3 flex flex-wrap gap-2 text-xs">
                      <span className="rounded-full bg-secondary px-3 py-1 capitalize">
                        {session.difficulty}
                      </span>
                      <span className="rounded-full bg-secondary px-3 py-1">
                        {session.question_count} questions
                      </span>
                      <span className="rounded-full bg-secondary px-3 py-1">
                        {session.duration_minutes ?? 0} min
                      </span>
                    </div>

                    {report && (
                      <>
                        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
                          {[
                            ["Technical", report.technical_score],
                            ["Communication", report.communication_score],
                            ["Confidence", report.confidence_score],
                            ["Problem Solving", report.problem_solving_score],
                          ].map(([label, value]) => (
                            <div key={label} className="rounded-lg bg-secondary/60 p-3">
                              <p className="text-xs text-muted-foreground">{label}</p>
                              <p className="mt-1 font-bold">{value}/100</p>
                            </div>
                          ))}
                        </div>
                        {report.summary && (
                          <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                            {report.summary}
                          </p>
                        )}
                      </>
                    )}
                  </article>
                );
              })}
          </div>
        )}
      </section>

      {stage === "setup" && (
        <SetupView
          category={category}
          difficulty={difficulty}
          categories={categories ?? []}
          onCategory={setCategory}
          onDifficulty={setDifficulty}
          onStart={startInterview}
        />
      )}

      {stage === "active" && (
        <ActiveView
          question={questions[idx]}
          idx={idx}
          total={questions.length}
          elapsed={elapsed}
          questionElapsed={questionElapsed}
          answered={answers.map((item) => Boolean(item.trim()))}
          markedForReview={markedForReview}
          onToggleReview={toggleReview}
          onSelect={(questionIndex) => {
            setIdx(questionIndex);
            setQuestionElapsed(0);
          }}
          answer={answers[idx]}
          onAnswer={(v) => {
            const next = [...answers];
            next[idx] = v;
            setAnswers(next);
          }}
          onPrev={() => {
            setIdx((i) => Math.max(0, i - 1));
            setQuestionElapsed(0);
          }}
          onNext={() => {
            setIdx((i) => Math.min(questions.length - 1, i + 1));
            setQuestionElapsed(0);
          }}
          onEnd={endInterview}
        />
      )}

      {stage === "result" && feedback && (
        <ResultView
          feedback={feedback}
          elapsedSec={elapsed}
          questions={questions}
          answers={answers}
          markedForReview={markedForReview}
          onReset={resetAll}
        />
      )}
    </div>
  );
}

function SetupView({
  category,
  difficulty,
  categories,
  onCategory,
  onDifficulty,
  onStart,
}: {
  category: string;
  difficulty: string;
  categories: { id: string; name: string }[];
  onCategory: (v: string) => void;
  onDifficulty: (v: string) => void;
  onStart: () => void;
}) {
  return (
    <div className="glass-strong rounded-3xl p-8 shadow-elegant">
      <div className="bg-brand-gradient mx-auto grid size-16 place-items-center rounded-2xl text-white shadow-elegant">
        <Sparkles className="size-7" />
      </div>
      <h2 className="mt-6 text-center text-2xl font-bold">Configure your session</h2>
      <p className="mt-2 text-center text-sm text-muted-foreground">
        We'll serve {TOTAL_QUESTIONS} random questions. Take your time â€” there's no penalty.
      </p>
      <div className="mx-auto mt-8 grid max-w-xl gap-4 sm:grid-cols-2">
        <div>
          <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-muted-foreground">
            Category
          </label>
          <Select value={category} onValueChange={onCategory}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="any">Any category</SelectItem>
              {categories.map((c) => (
                <SelectItem key={c.id} value={c.id}>
                  {c.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div>
          <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-muted-foreground">
            Difficulty
          </label>
          <Select value={difficulty} onValueChange={onDifficulty}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="any">Any difficulty</SelectItem>
              <SelectItem value="easy">Easy</SelectItem>
              <SelectItem value="medium">Medium</SelectItem>
              <SelectItem value="hard">Hard</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>
      <div className="mx-auto mt-8 flex max-w-xl justify-center">
        <Button
          onClick={onStart}
          className="bg-brand-gradient h-12 px-8 text-base font-semibold text-white"
        >
          <PlayCircle className="mr-2 size-5" />
          Start Mock Interview
        </Button>
      </div>
    </div>
  );
}

function ActiveView({
  question,
  idx,
  total,
  elapsed,
  questionElapsed,
  answered,
  markedForReview,
  onToggleReview,
  onSelect,
  answer,
  onAnswer,
  onPrev,
  onNext,
  onEnd,
}: {
  question: Question;
  idx: number;
  total: number;
  elapsed: number;
  questionElapsed: number;
  answered: boolean[];
  markedForReview: number[];
  onToggleReview: (questionIndex: number) => void;
  onSelect: (questionIndex: number) => void;
  answer: string;
  onAnswer: (v: string) => void;
  onPrev: () => void;
  onNext: () => void;
  onEnd: () => void;
}) {
  const pct = Math.min(100, ((idx + 1) / total) * 100);
  const remaining = Math.max(0, SECONDS_PER_QUESTION - questionElapsed);

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-border bg-card p-5">
        <div className="flex items-center justify-between gap-4">
          <div className="flex-1">
            <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
              Question {idx + 1} of {total}
            </p>
            <Progress value={pct} className="mt-2 h-2" />
          </div>
          <div className="flex items-center gap-2 rounded-xl border border-border bg-secondary/60 px-4 py-2.5 font-mono text-sm font-bold">
            <Timer className="size-4 text-primary" />
            {formatInterviewTime(remaining)}
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-border bg-card p-5">
        <div className="mb-3 flex items-center justify-between">
          <h3 className="text-sm font-semibold">Question Navigator</h3>
          <span className="text-xs text-muted-foreground">
            {answered.filter(Boolean).length} answered Â· {markedForReview.length} marked
          </span>
        </div>
        <div className="grid grid-cols-5 gap-2">
          {Array.from({ length: total }, (_, questionIndex) => (
            <button
              key={questionIndex}
              type="button"
              onClick={() => onSelect(questionIndex)}
              aria-label={`Go to question ${questionIndex + 1}`}
              aria-current={idx === questionIndex ? "step" : undefined}
              className={`rounded-lg border px-3 py-2 text-sm font-semibold transition-colors ${
                idx === questionIndex
                  ? "border-primary bg-primary text-primary-foreground"
                  : markedForReview.includes(questionIndex)
                    ? "border-yellow-500 bg-yellow-500/10 text-yellow-700"
                    : answered[questionIndex]
                      ? "border-green-500 bg-green-500/10 text-green-600"
                      : "border-border bg-secondary text-foreground hover:bg-accent"
              }`}
            >
              {questionIndex + 1}
              {markedForReview.includes(questionIndex) ? " â˜…" : ""}
            </button>
          ))}
        </div>
      </div>

      <div className="rounded-2xl border border-border bg-card p-8">
        <div className="mb-3 flex flex-wrap items-center gap-2">
          <span className="rounded-md bg-primary/10 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-primary">
            {question.interview_categories?.name ?? "General"}
          </span>
          <span className="rounded-md bg-warning/15 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-warning-foreground">
            {question.difficulty}
          </span>
        </div>
        <h2 className="text-xl font-bold md:text-2xl">{question.title}</h2>
        <p className="mt-3 whitespace-pre-wrap text-base leading-relaxed text-foreground/90">
          {question.question}
        </p>
        <div className="mt-6">
          <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
            <label
              htmlFor="mock-answer"
              className="block text-xs font-bold uppercase tracking-wider text-muted-foreground"
            >
              Your Answer
            </label>
            <Button
              type="button"
              size="sm"
              variant={markedForReview.includes(idx) ? "secondary" : "outline"}
              onClick={() => onToggleReview(idx)}
            >
              {markedForReview.includes(idx) ? "â˜… Marked for Review" : "â˜† Mark for Review"}
            </Button>
          </div>
          <label
            htmlFor="mock-answer"
            className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-muted-foreground"
          >
            Your Answer
          </label>
          <Textarea
            id="mock-answer"
            value={answer}
            onChange={(e) => onAnswer(e.target.value)}
            placeholder="Explain your approach. Pretend you're talking to your interviewerâ€¦"
            className="min-h-[200px]"
          />
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <Button variant="outline" onClick={onPrev} disabled={idx === 0}>
          <ChevronLeft className="mr-1 size-4" /> Previous
        </Button>
        <Button variant="destructive" onClick={onEnd}>
          <StopCircle className="mr-1 size-4" /> End Interview
        </Button>
        {idx < total - 1 ? (
          <Button
            onClick={onNext}
            disabled={!answer.trim()}
            className="bg-brand-gradient text-white"
          >
            Next <ChevronRight className="ml-1 size-4" />
          </Button>
        ) : (
          <Button
            onClick={onEnd}
            disabled={!answer.trim()}
            className="bg-brand-gradient text-white"
          >
            Finish & Get Feedback
          </Button>
        )}
      </div>
    </div>
  );
}

function ResultView({
  feedback,
  elapsedSec,
  questions,
  answers,
  markedForReview,
  onReset,
}: {
  feedback: MockFeedback;
  elapsedSec: number;
  questions: Question[];
  answers: string[];
  markedForReview: number[];
  onReset: () => void;
}) {
  const [reviewFilter, setReviewFilter] = useState<"all" | "answered" | "unanswered" | "marked">(
    "all",
  );

  const filteredQuestions = questions
    .map((question, index) => ({ question, index }))
    .filter(({ index }) => {
      const answered = Boolean(answers[index]?.trim());
      const marked = markedForReview.includes(index);

      if (reviewFilter === "answered") return answered;
      if (reviewFilter === "unanswered") return !answered;
      if (reviewFilter === "marked") return marked;
      return true;
    });

  const scores = [
    {
      label: "Technical",
      value: feedback.technical,
      icon: Brain,
      color: "var(--brand-blue)",
    },
    {
      label: "Communication",
      value: feedback.communication,
      icon: MessageCircle,
      color: "var(--brand-purple)",
    },
    {
      label: "Confidence",
      value: feedback.confidence,
      icon: TrendingUp,
      color: "var(--primary)",
    },
    {
      label: "Problem Solving",
      value: feedback.problemSolving,
      icon: Target,
      color: "var(--brand-violet)",
    },
  ];

  return (
    <div className="mock-interview-report space-y-6">
      <div className="flex justify-end no-print">
        <Button type="button" variant="outline" onClick={() => window.print()}>
          <Printer className="mr-2 size-4" />
          Print / Save as PDF
        </Button>
      </div>
      <div className="bg-brand-gradient relative overflow-hidden rounded-3xl p-8 text-white shadow-elegant">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(255,255,255,0.2),transparent_60%)]" />
        <div className="relative grid items-center gap-6 md:grid-cols-3">
          <div className="md:col-span-2">
            <p className="text-xs font-bold uppercase tracking-widest text-white/80">
              Practice Feedback Summary
            </p>
            <p className="text-xs text-muted-foreground">
              Estimated from response length and completion; not an AI or technical correctness
              assessment.
            </p>
            <h2 className="mt-2 text-3xl font-extrabold md:text-4xl">{feedback.summary}</h2>
            <p className="mt-3 text-sm text-white/85">
              Completed in {Math.round(elapsedSec / 60)} minutes
            </p>
          </div>
          <div className="text-center md:text-right">
            <div className="text-7xl font-extrabold leading-none">{feedback.overall}</div>
            <p className="text-xs font-bold uppercase tracking-widest text-white/80">Overall</p>
          </div>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {scores.map((s) => (
          <div key={s.label} className="rounded-2xl border border-border bg-card p-5">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-muted-foreground">
              <s.icon className="size-4" style={{ color: s.color }} /> {s.label}
            </div>
            <div className="mt-3 flex items-baseline justify-between">
              <span className="text-3xl font-bold">{s.value}</span>
              <span className="text-xs text-muted-foreground">/100</span>
            </div>
            <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-muted">
              <div
                className="h-full rounded-full"
                style={{
                  width: `${s.value}%`,
                  backgroundColor: s.color,
                }}
              />
            </div>
          </div>
        ))}
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        <FeedbackList title="Strengths" items={feedback.strengths} tone="success" />
        <FeedbackList title="Weaknesses" items={feedback.weaknesses} tone="warning" />
        <FeedbackList title="Suggestions" items={feedback.suggestions} tone="primary" />
      </div>

      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-xl font-bold">Question-wise Answer Review</h3>
            <p className="mt-1 text-sm text-muted-foreground">
              Review your responses from this interview.
            </p>
          </div>
          <div className="flex gap-3 text-xs font-semibold">
            <span className="text-green-600">
              {answers.filter((answer) => answer.trim().length > 0).length} Answered
            </span>
            <span className="text-destructive">
              {answers.filter((answer) => !answer.trim()).length} Not answered
            </span>
          </div>
        </div>

        <div className="flex flex-wrap gap-2 no-print">
          {(
            [
              ["all", "All Questions"],
              ["answered", "Answered"],
              ["unanswered", "Not Answered"],
              ["marked", "Marked for Review"],
            ] as const
          ).map(([value, label]) => (
            <Button
              key={value}
              type="button"
              size="sm"
              variant={reviewFilter === value ? "default" : "outline"}
              onClick={() => setReviewFilter(value)}
            >
              {label}
            </Button>
          ))}
        </div>

        <div className="space-y-3">
          {filteredQuestions.map(({ question, index }) => {
            const answer = answers[index]?.trim() ?? "";

            return (
              <article key={question.id} className="rounded-2xl border border-border bg-card p-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                    Question {index + 1}
                    {markedForReview.includes(index) && (
                      <span className="ml-2 text-yellow-600">â˜… Review</span>
                    )}
                  </span>
                  <span
                    className={`rounded-full px-3 py-1 text-xs font-semibold ${
                      answer
                        ? "bg-green-500/10 text-green-600"
                        : "bg-destructive/10 text-destructive"
                    }`}
                  >
                    {answer ? "Answered" : "Not Answered"}
                  </span>
                </div>

                <h4 className="mt-3 font-semibold">{question.title}</h4>
                <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-foreground/90">
                  {question.question}
                </p>

                <div className="mt-4 rounded-xl bg-secondary/60 p-4">
                  <p className="mb-2 text-xs font-bold uppercase tracking-wider text-muted-foreground">
                    Your Answer
                  </p>
                  <p className="whitespace-pre-wrap text-sm leading-relaxed">
                    {answer || "No answer was submitted for this question."}
                  </p>
                </div>
              </article>
            );
          })}
          {filteredQuestions.length === 0 && (
            <div className="rounded-2xl border border-dashed border-border p-8 text-center text-sm text-muted-foreground">
              No questions match this filter.
            </div>
          )}
        </div>
      </section>

      <div className="flex justify-end no-print">
        <Button onClick={onReset} className="bg-brand-gradient text-white">
          <RotateCcw className="mr-2 size-4" />
          Start a new mock
        </Button>
      </div>
    </div>
  );
}

function FeedbackList({
  title,
  items,
  tone,
}: {
  title: string;
  items: string[];
  tone: "success" | "warning" | "primary";
}) {
  const dotClass =
    tone === "success" ? "bg-success" : tone === "warning" ? "bg-warning" : "bg-primary";

  return (
    <div className="rounded-2xl border border-border bg-card p-6">
      <h3 className="text-sm font-bold uppercase tracking-wider text-muted-foreground">{title}</h3>
      <ul className="mt-4 space-y-3">
        {items.map((s) => (
          <li key={s} className="flex items-start gap-2 text-sm">
            <span className={`mt-2 size-1.5 shrink-0 rounded-full ${dotClass}`} />
            <span className="text-foreground/90">{s}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
