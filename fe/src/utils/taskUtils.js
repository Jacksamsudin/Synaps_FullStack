
// 1. Validasi data tugas
export function validateTaskForm(form) {
  if (
    !form.title.trim() ||
    !form.course ||
    !form.deadline
  ) {
    return "Mohon isi judul, mata kuliah, dan deadline.";
  }

  return "";
}

// 2. Filter dan pencarian tugas
export function filterTasks(tasks, search, statusFilter) {
  const keyword = search.toLowerCase();

  return tasks.filter((task) => {
    const matchesSearch =
      task.title.toLowerCase().includes(keyword) ||
      task.course.toLowerCase().includes(keyword);

    const matchesStatus =
      statusFilter === "Semua Status" ||
      task.status === statusFilter;

    return matchesSearch && matchesStatus;
  });
}

// 3. Format tanggal Indonesia
export function formatDate(date) {
  if (!date) return "Belum ditentukan";

  return new Date(`${date}T00:00:00`).toLocaleDateString("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric"
  });
}
