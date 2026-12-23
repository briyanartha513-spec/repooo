import { useEffect, useState } from "react";
import {
  MENUS,
  ACTION_LABEL,
  ROLES,
  ROLE_PERMISSIONS,
  getUserPermissions,
} from "@/Utils/Helpers/PermissionHelpers";

const UserPermissionModal = ({ isOpen, user, onClose, onSave }) => {
  const [role, setRole] = useState("mahasiswa");
  const [permissions, setPermissions] = useState([]);

  useEffect(() => {
    if (user) {
      setRole(user.role || "mahasiswa");
      setPermissions(getUserPermissions(user));
    }
  }, [user, isOpen]);

  if (!isOpen || !user) return null;

  const handleRoleChange = (newRole) => {
    setRole(newRole);
    // Otomatis isi default permission sesuai role yang dipilih
    setPermissions(ROLE_PERMISSIONS[newRole] || []);
  };

  const handleTogglePermission = (perm) => {
    setPermissions((prev) =>
      prev.includes(perm) ? prev.filter((p) => p !== perm) : [...prev, perm]
    );
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave({ role, permissions });
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between px-6 py-4 border-b">
          <div>
            <h2 className="text-lg font-bold text-gray-800">
              Ubah Role &amp; Permission
            </h2>
            <p className="text-xs text-gray-500">
              {user.nama} ({user.email})
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 text-xl leading-none"
          >
            ×
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1">
              Role User
            </label>
            <select
              value={role}
              onChange={(e) => handleRoleChange(e.target.value)}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm capitalize"
            >
              {ROLES.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-2">
              Daftar Permission ({permissions.length} dipilih)
            </label>
            <div className="border border-gray-200 rounded-lg divide-y divide-gray-100">
              {MENUS.map((menu) => (
                <div key={menu.key} className="p-3">
                  <p className="text-sm font-semibold text-gray-800 mb-2">
                    {menu.label}
                  </p>
                  <div className="flex flex-wrap gap-3">
                    {menu.actions.map((action) => {
                      const permKey = `${menu.key}:${action}`;
                      return (
                        <label
                          key={permKey}
                          className="inline-flex items-center gap-1.5 text-xs text-gray-700 cursor-pointer"
                        >
                          <input
                            type="checkbox"
                            checked={permissions.includes(permKey)}
                            onChange={() => handleTogglePermission(permKey)}
                            className="rounded border-gray-300"
                          />
                          <span>{ACTION_LABEL[action] || action}</span>
                        </label>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm border border-gray-300 rounded-lg hover:bg-gray-50"
            >
              Batal
            </button>
            <button
              type="submit"
              className="px-4 py-2 text-sm bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium"
            >
              Simpan
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default UserPermissionModal;