
import { describe, it, expect } from "vitest";

import {
  validateTaskForm,
  filterTasks,
  formatDate,
} from "./taskUtils.js";

describe("validateTaskForm()", () => {

  it("harus menerima data tugas yang lengkap", () => {
    // Arrange
    const form = {
      title: "Membuat Website",
      course: "Pemrograman Web",
      deadline: "2026-12-10",
    };

    // Act
    const result = validateTaskForm(form);

    // Assert
    expect(result).toBe("");
  });

  it("harus menolak judul tugas yang kosong", () => {
    // Arrange
    const form = {
      title: "   ",
      course: "Pemrograman Web",
      deadline: "2026-12-10",
    };

    // Act
    const result = validateTaskForm(form);

    // Assert
    expect(result).toBe(
      "Mohon isi judul, mata kuliah, dan deadline."
    );
  });

  it("harus menolak data tanpa deadline", () => {
    // Arrange
    const form = {
      title: "Membuat Website",
      course: "Pemrograman Web",
      deadline: "",
    };

    // Act
    const result = validateTaskForm(form);

    // Assert
    expect(result).toBe(
      "Mohon isi judul, mata kuliah, dan deadline."
    );
  });

});

describe("filterTasks()", () => {

  const tasks = [
    {
      id: 1,
      title: "Membuat Website",
      course: "Pemrograman Web",
      status: "Belum Selesai",
    },
    {
      id: 2,
      title: "Laporan AI",
      course: "Artificial Intelligence",
      status: "Selesai",
    },
    {
      id: 3,
      title: "Struktur Data",
      course: "Struktur Data",
      status: "Sedang Dikerjakan",
    },
  ];

  it("harus menemukan tugas berdasarkan judul", () => {
    // Arrange
    const keyword = "website";
    const status = "Semua Status";

    // Act
    const result = filterTasks(tasks, keyword, status);

    // Assert
    expect(result).toHaveLength(1);
    expect(result[0].title).toBe("Membuat Website");
  });

  it("harus menemukan tugas berdasarkan mata kuliah", () => {
    // Arrange
    const keyword = "artificial intelligence";
    const status = "Semua Status";

    // Act
    const result = filterTasks(tasks, keyword, status);

    // Assert
    expect(result).toHaveLength(1);
    expect(result[0].id).toBe(2);
  });

  it("harus menyaring tugas berdasarkan status", () => {
    // Arrange
    const keyword = "";
    const status = "Selesai";

    // Act
    const result = filterTasks(tasks, keyword, status);

    // Assert
    expect(result).toHaveLength(1);
    expect(result[0].status).toBe("Selesai");
  });

});

describe("formatDate()", () => {

  it("harus menampilkan tanggal dalam format Indonesia", () => {
    // Arrange
    const date = "2026-12-06";

    // Act
    const result = formatDate(date);

    // Assert
    expect(result).toBe("6 Des 2026");
  });

  it("harus menampilkan pesan jika tanggal kosong", () => {
    // Arrange
    const date = "";

    // Act
    const result = formatDate(date);

    // Assert
    expect(result).toBe("Belum ditentukan");
  });

  it("harus dapat memformat tanggal kabisat", () => {
    // Arrange
    const date = "2024-02-29";

    // Act
    const result = formatDate(date);

    // Assert
    expect(result).toBe("29 Feb 2024");
  });

});
