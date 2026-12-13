
import { useState } from "react";
import { ArrowLeft, Save, Sparkles } from "lucide-react";
import { validateTaskForm } from "../utils/taskUtils.js";
import { parseTaskWithAI } from "../services/api.js";

const emptyForm = {
  title: "",
  course: "",
  deadline: "",
  priority: "Sedang",
  status: "Belum Selesai",
  description: "",
};

export default function TaskForm({ onAddTask, onCancel }) {
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState("");

  const [aiPrompt, setAiPrompt] = useState("");
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState("");
  const [aiSuccess, setAiSuccess] = useState("");

  function handleChange(event) {
    const { name, value } = event.target;

    setForm((current) => ({
      ...current,
      [name]: value,
    }));
  }

  // Membuat draf tugas menggunakan AI
  async function handleGenerateWithAI() {
    setAiError("");
    setAiSuccess("");

    if (aiPrompt.trim().length < 5) {
      setAiError(
        "Deskripsi tugas minimal 5 karakter."
      );
      return;
    }

    setAiLoading(true);

    try {
      const result = await parseTaskWithAI(aiPrompt.trim());

      setForm((current) => ({
        ...current,
        title: result.title || current.title,
        description: result.description || current.description,
        course: result.course || current.course,
        deadline: result.deadline || current.deadline,
        priority: ["Rendah", "Sedang", "Tinggi"].includes(
          result.priority
        )
          ? result.priority
          : current.priority,
        status: "Belum Selesai",
      }));

      setAiSuccess(
        "Draf tugas berhasil dibuat. Periksa dan lengkapi kembali sebelum disimpan."
      );
    } catch (err) {
      setAiError(
        err.message || "Gagal membuat draf menggunakan AI."
      );
    } finally {
      setAiLoading(false);
    }
  }

  // Menyimpan tugas setelah dikonfirmasi pengguna
  function handleSubmit(event) {
    event.preventDefault();

    setError("");

    const validationError = validateTaskForm(form);

    if (validationError) {
      setError(validationError);
      return;
    }

    onAddTask({
      ...form,
      title: form.title.trim(),
      description: form.description.trim(),
    });

    setForm(emptyForm);
    setAiPrompt("");
    setAiSuccess("");
    setAiError("");
  }

  return (
    <section className="panel form-panel">
      <div className="panel-heading">
        <div>
          <p className="eyebrow">TUGAS BARU</p>
          <h2>Informasi tugas</h2>
          <p className="muted">
            Lengkapi informasi berikut.
          </p>
        </div>

        <button
          className="text-button"
          type="button"
          onClick={onCancel}
        >
          <ArrowLeft size={16} /> Kembali
        </button>
      </div>

      {/* AI Task Composer */}
      <div className="field full">
        <label htmlFor="ai-prompt">
          <Sparkles size={15} /> Buat draf tugas dengan AI
        </label>

        <textarea
          id="ai-prompt"
          value={aiPrompt}
          onChange={(event) => setAiPrompt(event.target.value)}
          rows="3"
          maxLength={500}
          placeholder="Contoh: Saya harus membuat laporan praktikum Basis Data, dikumpulkan tanggal 18 Desember 2026, dengan prioritas tinggi."
        />

        <button
          type="button"
          className="secondary-button"
          onClick={handleGenerateWithAI}
          disabled={aiLoading}
        >
          <Sparkles size={17} />
          {aiLoading
            ? "Sedang membuat draf..."
            : "Buat dengan AI"}
        </button>

        {aiError && (
          <p className="form-error" role="alert">
            {aiError}
          </p>
        )}

        {aiSuccess && (
          <p className="muted" role="status">
            {aiSuccess}
          </p>
        )}
      </div>

      {/* Form tugas */}
      <form onSubmit={handleSubmit} className="task-form">
        {error && (
          <p className="form-error" role="alert">
            {error}
          </p>
        )}

        <div className="field full">
          <label htmlFor="title">Judul tugas *</label>
          <input
            id="title"
            name="title"
            value={form.title}
            onChange={handleChange}
            placeholder="Contoh: Membuat website React"
            required
          />
        </div>

        <div className="field full">
          <label htmlFor="description">Deskripsi</label>
          <textarea
            id="description"
            name="description"
            value={form.description}
            onChange={handleChange}
            rows="3"
            placeholder="Jelaskan pekerjaan yang harus diselesaikan..."
          />
        </div>

        <div className="field">
          <label htmlFor="course">Mata kuliah *</label>
          <select
            id="course"
            name="course"
            value={form.course}
            onChange={handleChange}
            required
          >
            <option value="">Pilih mata kuliah</option>
            <option>Pemrograman Web</option>
            <option>Konstruksi Perangkat Lunak</option>
            <option>Artificial Intelligence</option>
            <option>Struktur Data</option>
            <option>Basis Data</option>
          </select>
        </div>

        <div className="field">
          <label htmlFor="deadline">Deadline *</label>
          <input
            id="deadline"
            type="date"
            name="deadline"
            value={form.deadline}
            onChange={handleChange}
            required
          />
        </div>

        <div className="field">
          <label htmlFor="priority">Prioritas</label>
          <select
            id="priority"
            name="priority"
            value={form.priority}
            onChange={handleChange}
          >
            <option>Rendah</option>
            <option>Sedang</option>
            <option>Tinggi</option>
          </select>
        </div>

        <div className="field">
          <label htmlFor="status">Status</label>
          <select
            id="status"
            name="status"
            value={form.status}
            onChange={handleChange}
          >
            <option>Belum Selesai</option>
            <option>Sedang Dikerjakan</option>
            <option>Selesai</option>
          </select>
        </div>

        <div className="form-actions full">
          <button
            className="primary-button"
            type="submit"
          >
            <Save size={17} /> Simpan tugas
          </button>

          <button
            className="secondary-button"
            type="button"
            onClick={() => {
              setForm(emptyForm);
              setError("");
              setAiPrompt("");
              setAiError("");
              setAiSuccess("");
            }}
          >
            Reset form
          </button>
        </div>
      </form>

      <p className="form-note">
        * Wajib diisi. Hasil AI merupakan draf yang perlu
        diperiksa dan dikonfirmasi sebelum disimpan.
      </p>
    </section>
  );
}
