
import { useEffect, useMemo, useState } from "react";
import { filterTasks } from "./utils/taskUtils.js";
import {
  BookOpenCheck,
  CalendarDays,
  Plus,
  Search,
} from "lucide-react";

import Header from "./components/Header.jsx";
import TaskSummary from "./components/TaskSummary.jsx";
import TaskForm from "./components/TaskForm.jsx";
import TaskList from "./components/TaskList.jsx";
import EmptyState from "./components/EmptyState.jsx";
import LoginForm from "./components/loginForm.jsx";

import {
  getTasks,
  createTask,
  updateTask,
  deleteTask,
  getToken,
  loginUser,
} from "./services/api.js";

export default function App() {
  const [tasks, setTasks] = useState([]);
  const [activePage, setActivePage] = useState("dashboard");
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState("Semua Status");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const pageSize = 5;

  // Debouncing pencarian selama 300 ms
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search);
    }, 300);

    return () => clearTimeout(timer);
  }, [search]);

  // Kembali ke halaman pertama saat filter berubah
  useEffect(() => {
    setCurrentPage(1);
  }, [debouncedSearch, statusFilter]);

  const [isAuthenticated, setIsAuthenticated] = useState(
    () => Boolean(getToken())
  );

  async function loadTasks() {
    try {
      setLoading(true);
      setError("");

      const data = await getTasks();
      setTasks(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }
  async function handleLogin(email, password) {
    try {
      setError("");

      await loginUser(email, password);

      setIsAuthenticated(true);
    } catch (err) {
      setError(err.message || "Login gagal");
    }
  }
  useEffect(() => {
    if (isAuthenticated) {
      loadTasks();
    }
  }, [isAuthenticated]);

  const summary = useMemo(
    () => ({
      total: tasks.length,
      pending: tasks.filter(
        (task) => task.status !== "Selesai"
      ).length,
      completed: tasks.filter(
        (task) => task.status === "Selesai"
      ).length,
    }),
    [tasks]
  );

  const filteredTasks = useMemo(
    () => filterTasks(tasks, debouncedSearch, statusFilter),
    [tasks, debouncedSearch, statusFilter]
  );

  const totalPages = Math.max(
    1,
    Math.ceil(filteredTasks.length / pageSize)
  );

  const paginatedTasks = useMemo(() => {
    const start = (currentPage - 1) * pageSize;

    return filteredTasks.slice(start, start + pageSize);
  }, [filteredTasks, currentPage]);

  // POST: Menambahkan tugas
  async function addTask(newTask) {
    try {
      setError("");

      const createdTask = await createTask(newTask);

      setTasks((currentTasks) => [
        createdTask,
        ...currentTasks,
      ]);

      setActivePage("tasks");
    } catch (err) {
      setError(err.message);
    }
  }

  // DELETE: Menghapus tugas
  async function handleDeleteTask(id) {
    try {
      setError("");

      await deleteTask(id);

      setTasks((currentTasks) =>
        currentTasks.filter((task) => task.id !== id)
      );
    } catch (err) {
      setError(err.message);
    }
  }

  // PATCH: Mengubah status tugas
  async function handleUpdateStatus(id, status) {
    try {
      setError("");

      const currentTask = tasks.find(
        (task) => task.id === id
      );

      if (!currentTask) return;

      const updatedTask = await updateTask(id, {
        ...currentTask,
        status,
      });

      setTasks((currentTasks) =>
        currentTasks.map((task) =>
          task.id === id ? updatedTask : task
        )
      );
    } catch (err) {
      setError(err.message);
    }
  }

  if (!isAuthenticated) {
    return (
      <div className="app-shell">
        <LoginForm
          onLogin={handleLogin}
          error={error}
        />
      </div>
    );
  }

  return (
    <div className="app-shell">
      <Header
        activePage={activePage}
        onNavigate={setActivePage}
      />

      <main className="main-content">
        <section className="welcome">
          <div>
            <p className="eyebrow">RUANG KERJA KULIAH</p>

            <h1>
              {activePage === "add"
                ? "Catat tugas baru."
                : activePage === "tasks"
                  ? "Semua tugasmu."
                  : "Halo, Tegar!"}
            </h1>

            <p className="welcome-copy">
              {activePage === "add"
                ? "Masukkan detail tugas agar deadline tetap terpantau."
                : "Kelola tugas kuliah dan deadline-mu dalam satu tempat."}
            </p>
          </div>

          <div className="welcome-icon">
            <BookOpenCheck size={28} />
          </div>
        </section>

        <TaskSummary summary={summary} />

        {error && (
          <div className="form-error" role="alert">
            {error}
          </div>
        )}

        {activePage === "add" ? (
          <TaskForm
            onAddTask={addTask}
            onCancel={() => setActivePage("tasks")}
          />
        ) : (
          <section className="panel">
            <div className="panel-heading">
              <div>
                <p className="eyebrow">
                  {activePage === "dashboard"
                    ? "PANTAU PROGRES"
                    : "DAFTAR TUGAS"}
                </p>

                <h2>
                  {activePage === "dashboard"
                    ? "Tugas perkuliahan"
                    : "Semua tugas"}
                </h2>

                <p className="muted">
                  Tetap fokus pada tugas yang paling penting.
                </p>
              </div>

              <button
                className="primary-button"
                onClick={() => setActivePage("add")}
              >
                <Plus size={17} /> Tambah tugas
              </button>
            </div>

            <div className="filters">
              <label className="search-box">
                <Search size={17} />

                <input
                  value={search}
                  onChange={(event) =>
                    setSearch(event.target.value)
                  }
                  placeholder="Cari judul atau mata kuliah..."
                  aria-label="Cari tugas"
                />
              </label>

              <select
                value={statusFilter}
                onChange={(event) =>
                  setStatusFilter(event.target.value)
                }
                aria-label="Filter status"
              >
                <option>Semua Status</option>
                <option>Belum Selesai</option>
                <option>Sedang Dikerjakan</option>
                <option>Selesai</option>
              </select>
            </div>

            {loading ? (
              <p className="muted">Memuat data tugas...</p>

            ) : filteredTasks.length > 0 ? (
              <>
                <TaskList
                  tasks={
                    activePage === "dashboard"
                      ? filteredTasks.slice(0, 5)
                      : paginatedTasks
                  }
                  onDeleteTask={handleDeleteTask}
                  onUpdateStatus={handleUpdateStatus}
                />

                {activePage === "tasks" && totalPages > 1 && (
                  <div className="pagination">
                    <button
                      className="secondary-button"
                      disabled={currentPage === 1}
                      onClick={() =>
                        setCurrentPage((p) => p - 1)
                      }
                    >
                      Sebelumnya
                    </button>

                    <span>
                      Halaman {currentPage} dari {totalPages}
                    </span>

                    <button
                      className="secondary-button"
                      disabled={currentPage === totalPages}
                      onClick={() =>
                        setCurrentPage((p) => p + 1)
                      }
                    >
                      Selanjutnya
                    </button>
                  </div>
                )}
              </>
            ) : (

              <EmptyState
                message={
                  tasks.length === 0
                    ? "Belum ada data Tugas"
                    : "Tidak ada tugas yang cocok dengan pencarian."
                }
              />
            )}

            <div className="panel-footer">
              <CalendarDays size={15} />
              Data tugas tersimpan melalui backend Synaps.
            </div>
          </section>
        )}

        <footer className="footer">
          Synaps <span>•</span> I Kadek Tegar Suanda
        </footer>
      </main>
    </div>
  );
}
