import { useEffect, useState } from "react";
import { X } from "lucide-react";

export default function TaskModal({ task, onClose, onSave, saving }) {
  const [form, setForm] = useState({ title: "", description: "", dueDate: "" });
  const [error, setError] = useState("");

  useEffect(() => {
    setForm({
      title: task?.title || "",
      description: task?.description || "",
      dueDate: task?.dueDate ? new Date(task.dueDate).toISOString().slice(0, 10) : ""
    });
    setError("");
  }, [task]);

  function update(e) { setForm((current) => ({ ...current, [e.target.name]: e.target.value })); }

  async function submit(e) {
    e.preventDefault();
    if (!form.title.trim()) return setError("Please enter a task title.");
    try {
      await onSave({ ...form, dueDate: form.dueDate || null });
      onClose();
    } catch (err) { setError(err.message || "Could not save this task."); }
  }

  return <div className="fixed inset-0 z-50 grid place-items-center bg-slate-950/40 p-4" role="presentation" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
    <section role="dialog" aria-modal="true" aria-labelledby="task-modal-title" className="w-full max-w-lg rounded-3xl bg-white p-6 shadow-2xl">
      <div className="mb-6 flex items-center justify-between">
        <div><p className="text-xs font-semibold uppercase tracking-[.18em] text-indigo-600">{task ? "Refine your task" : "New task"}</p>
          <h2 id="task-modal-title" className="mt-1 text-2xl font-bold text-slate-900">{task ? "Edit task" : "Create a task"}</h2></div>
        <button onClick={onClose} aria-label="Close dialog" className="rounded-full p-2 text-slate-500 hover:bg-slate-100"><X size={19} /></button>
      </div>
      <form onSubmit={submit} className="space-y-4">
        <label className="field-label">Task title
          <input autoFocus name="title" maxLength="120" value={form.title} onChange={update} placeholder="What needs to get done?" className="field-input" />
        </label>
        <label className="field-label">Description
          <textarea name="description" maxLength="1000" rows="4" value={form.description} onChange={update} placeholder="Add a few details…" className="field-input resize-none" />
        </label>
        <label className="field-label">Due date
          <input type="date" name="dueDate" value={form.dueDate} onChange={update} className="field-input" />
        </label>
        {error && <p role="alert" className="text-sm text-rose-600">{error}</p>}
        <div className="flex justify-end gap-3 pt-2">
          <button type="button" onClick={onClose} className="btn-secondary">Cancel</button>
          <button disabled={saving} className="btn-primary">{saving ? "Saving…" : task ? "Save changes" : "Create task"}</button>
        </div>
      </form>
    </section>
  </div>;
}
