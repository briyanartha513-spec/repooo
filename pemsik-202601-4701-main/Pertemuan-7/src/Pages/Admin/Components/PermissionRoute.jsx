import Card from "@/Pages/Admin/Components/Card";
import Heading from "@/Pages/Admin/Components/Heading";
import { getCurrentUser, hasPermission } from "@/Utils/Helpers/PermissionHelpers";

const PermissionRoute = ({ permission, children }) => {
  const user = getCurrentUser();

  if (!hasPermission(user, permission)) {
    return (
      <Card>
        <Heading as="h2" className="mb-2 text-left">Akses ditolak</Heading>
        <p className="text-sm text-red-600">
          Kamu tidak punya izin untuk membuka halaman ini.
        </p>
      </Card>
    );
  }

  return children;
};

export default PermissionRoute;