export type PracticeTask = { id: string; title: string; done: boolean };
export type PracticePlan = { target: number; tasks: PracticeTask[] };

export function readPlan(raw: string | null): PracticePlan {
  const fallback = { target: 5, tasks: [] };
  try {
    const value = JSON.parse(raw ?? "null");
    if (
      !value ||
      !Number.isInteger(value.target) ||
      value.target < 1 ||
      value.target > 50 ||
      !Array.isArray(value.tasks)
    )
      return fallback;
    const seen = new Set<string>();
    const tasks: PracticeTask[] = [];
    for (const task of value.tasks) {
      if (
        !task ||
        typeof task.id !== "string" ||
        seen.has(task.id) ||
        typeof task.title !== "string" ||
        !task.title.trim() ||
        typeof task.done !== "boolean"
      )
        continue;
      seen.add(task.id);
      tasks.push({ id: task.id, title: task.title.trim().slice(0, 120), done: task.done });
      if (tasks.length === 30) break;
    }
    return { target: value.target, tasks };
  } catch {
    return fallback;
  }
}

export function addTask(plan: PracticePlan, title: string, id: string): PracticePlan {
  const clean = title.trim().slice(0, 120);
  if (!clean || plan.tasks.length >= 30 || plan.tasks.some((task) => task.id === id)) return plan;
  return { ...plan, tasks: [...plan.tasks, { id, title: clean, done: false }] };
}
