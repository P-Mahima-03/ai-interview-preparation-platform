import { useState } from "react";
import { searchQuestions, type SearchQuestion } from "@/lib/question-search";
import { selectedQuestions, toggleSelection } from "@/lib/question-selection";
import { QuestionSelectionList } from "./QuestionSelectionList";
export function QuestionSetBuilder({ questions }: { questions: SearchQuestion[] }) {
  const [query, setQuery] = useState("");
  const [ids, setIds] = useState<string[]>([]);
  const [notice, setNotice] = useState("");
  const rows = searchQuestions(questions, query);
  const selected = selectedQuestions(questions, ids);
  async function copy() {
    try {
      await navigator.clipboard.writeText(
        selected.map((q, i) => `${i + 1}. ${q.title}\n${q.question}`).join("\n\n"),
      );
      setNotice("Questions copied.");
    } catch {
      setNotice("Clipboard unavailable. Select and copy the preview manually.");
    }
  }
  return (
    <details className="mb-6 rounded-2xl border bg-card p-5">
      <summary className="font-bold cursor-pointer">Custom question set</summary>
      <label className="block my-2">
        Search questions
        <input
          className="block w-full border rounded p-2 bg-background"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      </label>
      <p>
        {rows.length} matches · {selected.length}/20 selected
      </p>
      <QuestionSelectionList
        rows={rows}
        ids={ids}
        onToggle={(id) => setIds((old) => toggleSelection(old, id))}
      />
      <button className="border rounded p-2 mt-2" onClick={() => setIds([])}>
        Clear selection
      </button>{" "}
      <button
        className="border rounded p-2"
        disabled={!selected.length}
        onClick={() => void copy()}
      >
        Copy question set
      </button>
      <p role="status">{notice}</p>
      <ol className="list-decimal pl-5">
        {selected.map((q) => (
          <li key={q.id}>
            {q.title}: {q.question}
          </li>
        ))}
      </ol>
    </details>
  );
}
