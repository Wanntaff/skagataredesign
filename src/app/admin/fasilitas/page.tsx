"use client";

import React, { useState, useRef } from "react";
import {
  Plus,
  Trash2,
  Edit2,
  Check,
  ExternalLink,
} from "lucide-react";
import Link from "next/link";
import { useCMS } from "@/lib/store";
import { FacilityItem } from "@/lib/data-initial";
import ImageUploadInput from "@/components/admin/ImageUploadInput";
import AdminPageHeader from "@/components/admin/AdminPageHeader";

export default function AdminFasilitasPage() {
  const { facilities, updateFacilities } = useCMS();
  const [savedMessage, setSavedMessage] = useState("");
  const formRef = useRef<HTMLDivElement>(null);

  const [editingFacility, setEditingFacility] = useState<FacilityItem | null>(null);
  const [isAdding, setIsAdding] = useState(false);
  const [form, setForm] = useState<FacilityItem>({
    id: "",
    title: "",
    category: "Teknik Mesin",
    image: "",
    desc: "",
    equipment: [],
  });

  const [equipmentInput, setEquipmentInput] = useState("");

  const notifySaved = (msg: string) => {
    setSavedMessage(msg);
    setTimeout(() => setSavedMessage(""), 3000);
  };

  const handleStartAdd = () => {
    setEditingFacility(null);
    setForm({
      id: "fac-" + Date.now(),
      title: "",
      category: "Teknik Mesin",
      image: "",
      desc: "",
      equipment: [],
    });
    setEquipmentInput("");
    setIsAdding(true);
  };

  const handleStartEdit = (item: FacilityItem) => {
    setEditingFacility(item);
    setForm(item);
    setEquipmentInput((item.equipment || []).join(", "));
    setIsAdding(true);
    requestAnimationFrame(() => {
      formRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const parsedEquipment = equipmentInput
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);

    const payload: FacilityItem = {
      ...form,
      equipment: parsedEquipment,
    };

    if (editingFacility) {
      const updated = facilities.map((f) => (f.id === editingFacility.id ? payload : f));
      updateFacilities(updated);
      notifySaved("Data sarana & bengkel berhasil diperbarui!");
    } else {
      updateFacilities([...facilities, payload]);
      notifySaved("Fasilitas baru berhasil ditambahkan!");
    }
    setIsAdding(false);
    setEditingFacility(null);
  };

  const handleDelete = (id: string) => {
    if (confirm("Hapus data fasilitas bengkel ini dari daftar sarana sekolah?")) {
      updateFacilities(facilities.filter((f) => f.id !== id));
      notifySaved("Fasilitas berhasil dihapus.");
    }
  };

  return (
    <div className="admin-page space-y-6">
      <AdminPageHeader
        eyebrow="Manajemen Sarana & Prasarana"
        title="Kelola Fasilitas Bengkel & Laboratorium"
        description="Atur dokumentasi bengkel CNC, lab komputer, studio siaran TV, car lift otomotif, dan sarana umum."
        actions={
          <>
            <Link
              href="/profil/fasilitas"
              target="_blank"
              className="admin-btn-secondary"
            >
              <span>Lihat Halaman Publik</span>
              <ExternalLink className="w-3.5 h-3.5" strokeWidth={1.5} />
            </Link>
            {!isAdding && (
              <button onClick={handleStartAdd} className="admin-btn-primary">
                <Plus className="w-4 h-4" strokeWidth={1.75} />
                <span>Tambah Fasilitas</span>
              </button>
            )}
          </>
        }
      />

      {savedMessage && (
        <div className="p-4 bg-[var(--brand-50)] border border-[var(--hairline-strong)] text-[var(--brand-700)] rounded-[16px] text-[13px] font-semibold flex items-center gap-2">
          <Check className="w-4 h-4 text-[var(--brand-600)] shrink-0" strokeWidth={1.75} />
          <span>{savedMessage}</span>
        </div>
      )}

      {/* Form Tambah/Edit */}
      {isAdding && (
        <div ref={formRef} className="admin-card p-6 sm:p-8 space-y-5 scroll-mt-24">
          <div className="flex justify-between items-center pb-3 border-b border-[var(--hairline)]">
            <h3 className="font-semibold text-[16px] text-[var(--brand-900)]">
              {editingFacility ? "Edit Fasilitas Bengkel/Lab" : "Tambah Sarana Prasarana Baru"}
            </h3>
            <button
              onClick={() => setIsAdding(false)}
              className="text-[13px] font-medium text-[var(--text-secondary)] hover:text-[var(--brand-900)]"
            >
              Batal
            </button>
          </div>

          <form onSubmit={handleSave} className="space-y-4">
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="admin-label">
                  Nama Fasilitas / Ruang Praktik
                </label>
                <input
                  type="text"
                  required
                  placeholder="Contoh: CNC Machining Center & Fabrikasi Presisi"
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  className="admin-input"
                />
              </div>

              <div>
                <label className="admin-label">
                  Kategori Jurusan / Penanggung Jawab
                </label>
                <select
                  value={form.category}
                  onChange={(e) => setForm({ ...form, category: e.target.value })}
                  className="admin-input"
                >
                  <option value="Teknik Mesin">Teknik Mesin</option>
                  <option value="Broadcasting">Broadcasting (Skagata TV)</option>
                  <option value="TJKT">TJKT (Jaringan &amp; Komputer)</option>
                  <option value="Elektronika">Elektronika &amp; Robotika</option>
                  <option value="Otomotif">Otomotif &amp; Kendaraan Listrik</option>
                  <option value="DPIB">DPIB (Arsitektur &amp; BIM)</option>
                  <option value="Konstruksi">Konstruksi Perumahan</option>
                  <option value="Listrik">Listrik &amp; Daya Industri</option>
                  <option value="Fasilitas Umum">Fasilitas Umum (Perpus / Lapangan / Aula)</option>
                </select>
              </div>
            </div>

            <div>
              <label className="admin-label">
                Deskripsi Spesifikasi &amp; Kapasitas
              </label>
              <textarea
                rows={3}
                required
                placeholder="Jelaskan perlengkapan, mesin utama, luas, dan standar industri fasilitas ini..."
                value={form.desc}
                onChange={(e) => setForm({ ...form, desc: e.target.value })}
                className="admin-input leading-relaxed"
              />
            </div>

            <div>
              <label className="admin-label">
                Daftar Peralatan Utama (Pisahkan dengan koma)
              </label>
              <input
                type="text"
                placeholder="Contoh: CNC Milling 5-Axis, Mesin Bubut Presisi, Ruang CAD/CAM"
                value={equipmentInput}
                onChange={(e) => setEquipmentInput(e.target.value)}
                className="admin-input"
              />
            </div>

            <ImageUploadInput
              label="Foto Fasilitas / Bengkel (Upload dari Komputer / URL)"
              value={form.image}
              onChange={(url) => setForm({ ...form, image: url })}
              required
              placeholder="https://... atau unggah foto dari komputer"
              helperText="Foto akan ditampilkan sebagai visualisasi fasilitas di halaman profil."
            />

            <div className="flex justify-end gap-2.5 pt-3 border-t border-[var(--hairline)]">
              <button
                type="button"
                onClick={() => setIsAdding(false)}
                className="admin-btn-secondary"
              >
                Batal
              </button>
              <button type="submit" className="admin-btn-primary">
                Simpan Fasilitas
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Grid Fasilitas (Editorial caption, zero badge on photos) */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {facilities.map((fac) => (
          <div
            key={fac.id}
            className="admin-card-interactive overflow-hidden flex flex-col justify-between"
          >
            <div className="aspect-[16/10] bg-[var(--surface-secondary)] overflow-hidden">
              <img
                src={fac.image}
                alt={fac.title}
                className="w-full h-full object-cover"
              />
            </div>

            <div className="p-5 flex-1 flex flex-col justify-between">
              <div>
                <p className="text-[12px] font-semibold text-[var(--brand-ink)] mb-1">
                  {fac.category}
                </p>
                <h3 className="font-semibold text-[16px] leading-snug tracking-[-0.015em] text-[var(--brand-900)]">
                  {fac.title}
                </h3>
                <p className="text-[13px] text-[var(--text-secondary)] mt-1.5 leading-relaxed line-clamp-3">
                  {fac.desc}
                </p>

                {fac.equipment && fac.equipment.length > 0 && (
                  <div className="mt-3 pt-2.5 border-t border-[var(--hairline)] flex flex-wrap gap-1.5">
                    {fac.equipment.slice(0, 3).map((eq, i) => (
                      <span
                        key={i}
                        className="text-[11px] bg-[var(--surface-secondary)] text-[var(--text)] border border-[var(--hairline)] px-2.5 py-0.5 rounded-full"
                      >
                        {eq}
                      </span>
                    ))}
                    {fac.equipment.length > 3 && (
                      <span className="text-[11px] text-[var(--text-secondary)] self-center">
                        +{fac.equipment.length - 3} lainnya
                      </span>
                    )}
                  </div>
                )}
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 mt-4 border-t border-[var(--hairline)]">
                <button
                  onClick={() => handleStartEdit(fac)}
                  className="admin-btn-secondary !min-h-[34px] !px-3.5 text-[12px]"
                >
                  <Edit2 className="w-3.5 h-3.5" strokeWidth={1.5} />
                  <span>Edit</span>
                </button>
                <button
                  onClick={() => handleDelete(fac.id)}
                  className="admin-btn-danger !min-h-[34px] !px-3.5 text-[12px]"
                >
                  <Trash2 className="w-3.5 h-3.5" strokeWidth={1.5} />
                  <span>Hapus</span>
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
