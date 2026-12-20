
const API_BASE_URL =
  import.meta.env.VITE_API_URL || "http://localhost:3000";

const API_URL = `${API_BASE_URL}/tasks`;
const TOKEN_KEY = "synaps_access_token";

const statusToApi = {
  "Belum Selesai": "belum-selesai",
  "Sedang Dikerjakan": "sedang-dikerjakan",
  "Selesai": "selesai",
};

const statusFromApi = {
  "belum-selesai": "Belum Selesai",
  "sedang-dikerjakan": "Sedang Dikerjakan",
  "selesai": "Selesai",
};

// Mengambil token yang tersimpan
export function getToken() {
  return sessionStorage.getItem(TOKEN_KEY);
}

// Menghapus token saat logout
export function logoutUser() {
  sessionStorage.removeItem(TOKEN_KEY);
}

// Proses login
export async function loginUser(email, password) {
  const data = await request(
    `${API_BASE_URL}/auth/login`,
    {
      method: "POST",
      body: JSON.stringify({ email, password }),
    },
    false
  );

  if (!data?.accessToken) {
    throw new Error("Token tidak diterima dari server");
  }

  sessionStorage.setItem(TOKEN_KEY, data.accessToken);

  return data;


}



export async function parseTaskWithAI(prompt) {
  return request(`${API_BASE_URL}/ai/parse-task`, {
    method: "POST",
    body: JSON.stringify({ prompt }),
  });
}


function formatTask(task) {
  return {
    id: task.id,
    title: task.judul,
    description: task.deskripsi ?? "",
    course: task.matakuliah,
    deadline: String(task.deadline).slice(0, 10),
    priority:
      task.prioritas.charAt(0).toUpperCase() +
      task.prioritas.slice(1),
    status: statusFromApi[task.status] ?? "Belum Selesai",
  };
}

function prepareTask(task) {
  return {
    judul: task.title,
    deskripsi: task.description ?? "",
    matakuliah: task.course,
    deadline: task.deadline,
    prioritas: task.priority.toLowerCase(),
    status: statusToApi[task.status],
  };
}

// Request API dengan JWT
async function request(url, options = {}, includeAuth = true) {
  const token = includeAuth ? getToken() : null;

  const response = await fetch(url, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(token
        ? { Authorization: `Bearer ${token}` }
        : {}),
      ...options.headers,
    },
  });

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    throw new Error(
      data?.message
        ? Array.isArray(data.message)
          ? data.message.join(", ")
          : data.message
        : "Terjadi kesalahan pada server"
    );
  }

  return data;
}

export async function getTasks() {
  const data = await request(API_URL);
  return data.map(formatTask);
}

export async function createTask(task) {
  const data = await request(API_URL, {
    method: "POST",
    body: JSON.stringify(prepareTask(task)),
  });

  return formatTask(data);
}

export async function updateTask(id, changes) {
  const data = await request(`${API_URL}/${id}`, {
    method: "PATCH",
    body: JSON.stringify(prepareTask(changes)),
  });

  return formatTask(data);
}

export async function deleteTask(id) {
  return request(`${API_URL}/${id}`, {
    method: "DELETE",
  });
}
