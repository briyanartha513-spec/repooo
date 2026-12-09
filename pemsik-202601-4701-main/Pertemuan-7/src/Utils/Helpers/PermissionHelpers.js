export const MENUS = [
  { key: "dashboard", label: "Dashboard", actions: ["view"] },
  { key: "mahasiswa", label: "Mahasiswa", actions: ["view", "create", "edit", "delete"] },
  { key: "dosen", label: "Dosen", actions: ["view", "create", "edit", "delete"] },
  { key: "mata-kuliah", label: "Mata Kuliah", actions: ["view", "create", "edit", "delete"] },
  { key: "kelas", label: "Kelas", actions: ["view", "create", "edit", "delete"] },
  { key: "users", label: "Manajemen User", actions: ["manage"] },
];

export const ACTION_LABEL = {
  view: "Lihat",
  create: "Tambah",
  edit: "Edit",
  delete: "Hapus",
  manage: "Kelola",
};

export const ALL_PERMISSIONS = MENUS.flatMap((m) =>
  m.actions.map((a) => `${m.key}:${a}`)
);

export const ROLES = ["admin", "dosen", "mahasiswa"];

export const ROLE_PERMISSIONS = {
  admin: ALL_PERMISSIONS,
  dosen: [
    "dashboard:view",
    "mahasiswa:view",
    "dosen:view",
    "mata-kuliah:view",
    "mata-kuliah:create",
    "mata-kuliah:edit",
    "kelas:view",
  ],
  mahasiswa: [
    "dashboard:view",
    "mahasiswa:view",
    "dosen:view",
    "mata-kuliah:view",
    "mata-kuliah:edit",
    "kelas:view",
  ],
};

export const getCurrentUser = () => {
  try {
    return JSON.parse(localStorage.getItem("user"));
  } catch {
    return null;
  }
};

export const getUserPermissions = (user) => {
  if (!user) return [];
  if (!user.role) return ALL_PERMISSIONS;
  if (Array.isArray(user.permissions)) return user.permissions;
  return ROLE_PERMISSIONS[user.role] || [];
};

export const hasPermission = (user, permission) =>
  getUserPermissions(user).includes(permission);