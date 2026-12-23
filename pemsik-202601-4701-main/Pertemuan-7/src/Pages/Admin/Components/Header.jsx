import { useLocation, useNavigate } from "react-router-dom";
import Button from "@/Pages/Admin/Components/Button";
import { confirmLogout } from "@/Utils/Helpers/SwalHelpers";
import { getCurrentUser } from "@/Utils/Helpers/PermissionHelpers";

const titles = {
  dashboard: "Dashboard",
  mahasiswa: "Mahasiswa",
  dosen: "Dosen",
  "mata-kuliah": "Mata Kuliah",
};

const Header = () => {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const user = getCurrentUser();

  // Judul header mengikuti menu yang sedang dibuka: /admin/dosen -> "Dosen"
  const title = titles[pathname.split("/")[2]] || "Admin";

  const toggleProfileMenu = () => {
    const menu = document.getElementById("profileMenu");
    if (menu) menu.classList.toggle("hidden");
  };

  const handleLogout = () => {
    confirmLogout(() => {
      localStorage.removeItem("user");
      navigate("/");
    });
  };

  return (
    <header className="bg-white shadow-md">
      <div className="flex justify-between items-center px-6 py-4">
        <div>
          <h1 className="text-2xl font-semibold text-gray-800">{title}</h1>
          <p className="text-xs text-gray-500">
            Login sebagai:{" "}
            <span className="font-semibold">{user?.role || "-"}</span>
          </p>
        </div>
        <div className="relative">
          <Button
            onClick={toggleProfileMenu}
            className="w-8 h-8 rounded-full bg-gray-300 focus:outline-none"
          />
          <div
            id="profileMenu"
            className="absolute right-0 mt-2 w-40 bg-white rounded-md shadow-lg py-2 hidden"
          >
            <a href="#" className="block px-4 py-2 text-gray-700 hover:bg-gray-100">
              Profile
            </a>
            <button
              onClick={handleLogout}
              className="w-full text-left px-4 py-2 text-gray-700 hover:bg-gray-100"
            >
              Logout
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;