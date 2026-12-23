import { useEffect, useMemo, useState } from "react";
import { Check, CheckCheck, Circle, Clock3, LogOut, Plus, Search, SquarePen, Trash2, ListTodo, CalendarDays } from "lucide-react";
import toast from "react-hot-toast";
import { useAuth } from "../context/AuthContext";
import api, { getErrorMessage } from "../services/api";
import TaskModal from "../components/TaskModal";
import TaskSkeleton from "../components/TaskSkeleton";

const dateLabel = (value) => value ? new Date(value).toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" }) : "No due date";

export default function Dashboard() {
  const { user, logout } = useAuth();
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [modal, setModal] = useState(null);
  const [filter, setFilter] = useState("all");
  const [search, setSearch] = useState("");

  async function loadTasks() {
    setLoading(true);
    try { const { data } = await api.get("/tasks"); setTasks(data.tasks); }
    catch (error) { toast.error(getErrorMessage(error)); }
    finally { setLoading(false); }
  }
  useEffect(() => { loadTasks(); }, []);

  const visibleTasks = useMemo(() => tasks.filter((task) => {
    const matchesFilter = filter === "all" || (filter === "completed" ? task.isCompleted : !task.isCompleted);
    const matchesSearch = `${task.title} ${task.description}`.toLowerCase().includes(search.toLowerCase());
    return matchesFilter && matchesSearch;
  }), [tasks, filter, search]);

  const completed = tasks.filter((task) => task.isCompleted).length;
  const pending = tasks.length - completed;

  async function saveTask(values) {
    setSaving(true);
    try {
      if (modal?.task) {
        const { data } = await api.put(`/tasks/${modal.task._id}`, values);
        setTasks((current) => current.map((task) => task._id === data.task._id ? data.task : task));
        toast.success("Task updated.");
      } else {
        const { data } = await api.post("/tasks", values);
        setTasks((current) => [data.task, ...current]);
        toast.success("Task created.");
      }
    } catch (error) {
      const message = getErrorMessage(error);
      toast.error(message);
      throw new Error(message);
    } finally { setSaving(false); }
  }

  async function toggleTask(task) {
    const next = !task.isCompleted;
    try {
      const { data } = await api.patch(`/tasks/${task._id}/complete`, { isCompleted: next });
      setTasks((current) => current.map((item) => item._id === task._id ? data.task : item));
    } catch (error) { toast.error(getErrorMessage(error)); }
  }

  async function deleteTask(task) {
    if (!window.confirm(`Delete "${task.title}"? This cannot be undone.`)) return;
    try {
      await api.delete(`/tasks/${task._id}`);
      setTasks((current) => current.filter((item) => item._id !== task._id));
      toast.success("Task deleted.");
    } catch (error) { toast.error(getErrorMessage(error)); }
  }

  async function signOut() {
    try { await logout(); toast.success("Signed out."); }
    catch { toast.error("Could not sign out. Please try again."); }
  }

  return <main className="min-h-screen bg-[#f7f8fc]">
    <header className="border-b border-slate-200/80 bg-white">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4 sm:px-8">
        <div className="flex items-center gap-2 text-xl font-black tracking-tight text-slate-900"><span className="grid h-9 w-9 place-items-center rounded-xl bg-indigo-600 text-white"><ListTodo size={19} /></span>taskflow<span className="text-indigo-600">.</span></div>
        <div className="flex items-center gap-3"><div className="hidden text-right sm:block"><p className="text-sm font-bold text-slate-800">{user?.name}</p><p className="text-xs text-slate-400">{user?.email}</p></div><button onClick={signOut} className="icon-button" aria-label="Sign out" title="Sign out"><LogOut size={18} /></button></div>
      </div>
    </header>
    <div className="mx-auto max-w-7xl px-5 py-10 sm:px-8">
      <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
        <div><p className="text-sm font-semibold text-indigo-600">YOUR WORKSPACE</p><h1 className="mt-2 text-3xl font-black tracking-tight text-slate-950 sm:text-4xl">Good to see you, {user?.name?.split(" ")[0]}.</h1><p className="mt-2 text-slate-500">One step at a time. Here's what's on your list.</p></div>
        <button onClick={() => setModal({ task: null })} className="btn-primary"><Plus size={18} /> Add a task</button>
      </div>

      <section className="mt-8 grid gap-4 sm:grid-cols-3">
        <div className="stat-card"><span className="stat-icon bg-indigo-50 text-indigo-600"><ListTodo size={20} /></span><p className="stat-label">Total tasks</p><p className="stat-number">{tasks.length}</p></div>
        <div className="stat-card"><span className="stat-icon bg-amber-50 text-amber-600"><Clock3 size={20} /></span><p className="stat-label">To do</p><p className="stat-number">{pending}</p></div>
        <div className="stat-card"><span className="stat-icon bg-emerald-50 text-emerald-600"><CheckCheck size={20} /></span><p className="stat-label">Completed</p><p className="stat-number">{completed}</p></div>
      </section>

      <section className="mt-10">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div><h2 className="text-xl font-bold text-slate-900">Your tasks</h2><p className="mt-1 text-sm text-slate-500">Keep your priorities moving forward.</p></div>
          <div className="flex flex-col gap-3 sm:flex-row">
            <div className="relative"><Search size={17} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" /><input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search tasks…" className="field-input !w-full !py-2.5 !pl-10 sm:!w-56" /></div>
            <div className="flex rounded-xl border border-slate-200 bg-white p-1">{[["all","All"],["pending","To do"],["completed","Done"]].map(([value,label]) => <button key={value} onClick={() => setFilter(value)} className={`rounded-lg px-3 py-2 text-sm font-semibold transition ${filter === value ? "bg-indigo-600 text-white shadow-sm" : "text-slate-500 hover:text-slate-900"}`}>{label}</button>)}</div>
          </div>
        </div>

        {loading ? <div className="mt-5 grid gap-4 md:grid-cols-2 xl:grid-cols-3"><TaskSkeleton /><TaskSkeleton /><TaskSkeleton /></div> :
          visibleTasks.length ? <div className="mt-5 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {visibleTasks.map((task) => <article key={task._id} className={`task-card ${task.isCompleted ? "opacity-75" : ""}`}>
              <div className="flex items-start justify-between gap-3">
                <button onClick={() => toggleTask(task)} aria-label={task.isCompleted ? "Mark task as not completed" : "Mark task as completed"} className={`mt-0.5 shrink-0 rounded-full ${task.isCompleted ? "text-emerald-600" : "text-slate-300 hover:text-indigo-600"}`}>{task.isCompleted ? <CheckCircle2Icon /> : <Circle size={23} />}</button>
                <div className="flex items-center gap-1"><button onClick={() => setModal({ task })} className="icon-button" aria-label={`Edit ${task.title}`}><SquarePen size={16} /></button><button onClick={() => deleteTask(task)} className="icon-button hover:!bg-rose-50 hover:!text-rose-600" aria-label={`Delete ${task.title}`}><Trash2 size={16} /></button></div>
              </div>
              <h3 className={`mt-4 break-words text-lg font-bold ${task.isCompleted ? "text-slate-400 line-through" : "text-slate-900"}`}>{task.title}</h3>
              <p className="mt-2 min-h-12 whitespace-pre-wrap break-words text-sm leading-6 text-slate-500">{task.description || "No description added."}</p>
              <div className="mt-5 flex items-center gap-2 border-t border-slate-100 pt-4 text-xs font-medium text-slate-400"><CalendarDays size={14} /> {dateLabel(task.dueDate)}<span className={`ml-auto rounded-full px-2.5 py-1 text-[11px] font-bold ${task.isCompleted ? "bg-emerald-50 text-emerald-700" : "bg-amber-50 text-amber-700"}`}>{task.isCompleted ? "COMPLETED" : "IN PROGRESS"}</span></div>
            </article>)}
          </div> : <div className="mt-5 rounded-3xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center"><span className="mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-indigo-50 text-indigo-600"><ListTodo size={22} /></span><h3 className="mt-4 text-lg font-bold text-slate-900">{search || filter !== "all" ? "No matching tasks" : "Your list is a blank canvas."}</h3><p className="mt-2 text-sm text-slate-500">{search || filter !== "all" ? "Try another search or filter." : "Add your first task and start building momentum."}</p>{!search && filter === "all" && <button onClick={() => setModal({ task: null })} className="btn-primary mt-5"><Plus size={17} /> Create your first task</button>}</div>}
      </section>
    </div>
    {modal && <TaskModal task={modal.task} onClose={() => setModal(null)} onSave={saveTask} saving={saving} />}
  </main>;
}

function CheckCircle2Icon() {
  return <span className="grid h-[23px] w-[23px] place-items-center rounded-full bg-emerald-50"><Check size={15} /></span>;
}
