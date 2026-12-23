import Input from "@/Pages/Auth/Components/Input";
import Label from "@/Pages/Auth/Components/Label";
import Button from "@/Pages/Admin/Components/Button";

const MataKuliahModal = ({
  isOpen,
  isEdit,
  form,
  dosenList = [],
  onChange,
  onClose,
  onSubmit,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 flex items-center justify-center bg-[rgba(0,0,0,0.3)] z-50">
      <div className="bg-white rounded-lg shadow-lg w-full max-w-md">
        <div className="flex justify-between items-center p-4 border-b">
          <h2 className="text-lg font-semibold">
            {isEdit ? "Edit Mata Kuliah" : "Tambah Mata Kuliah"}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="text-gray-600 hover:text-red-500 text-xl"
          >
            &times;
          </button>
        </div>

        <form onSubmit={onSubmit} className="p-4 space-y-4">
          <div>
            <Label htmlFor="kode">Kode</Label>
            <Input
              id="kode"
              type="text"
              name="kode"
              value={form.kode}
              onChange={onChange}
              readOnly={isEdit}
              placeholder="Contoh: TIF101"
              required
            />
          </div>
          <div>
            <Label htmlFor="nama">Nama</Label>
            <Input
              id="nama"
              type="text"
              name="nama"
              value={form.nama}
              onChange={onChange}
              placeholder="Masukkan nama mata kuliah"
              required
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="sks">SKS</Label>
              <Input
                id="sks"
                type="number"
                name="sks"
                min="1"
                max="6"
                value={form.sks}
                onChange={onChange}
                placeholder="SKS"
                required
              />
            </div>
            <div>
              <Label htmlFor="semester">Semester</Label>
              <Input
                id="semester"
                type="number"
                name="semester"
                min="1"
                max="8"
                value={form.semester}
                onChange={onChange}
                placeholder="Semester"
                required
              />
            </div>
          </div>
          <div>
            <Label htmlFor="dosenId">Dosen Pengampu</Label>
            <select
              id="dosenId"
              name="dosenId"
              value={form.dosenId}
              onChange={onChange}
              required
              className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">-- Pilih Dosen --</option>
              {dosenList.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.nama}
                </option>
              ))}
            </select>
          </div>
          <div className="flex justify-end space-x-2">
            <Button type="button" onClick={onClose}>
              Batal
            </Button>
            <Button type="submit">Simpan</Button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default MataKuliahModal;