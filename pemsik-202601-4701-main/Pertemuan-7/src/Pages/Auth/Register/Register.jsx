import { useState } from "react";
import { useNavigate } from "react-router-dom";

import Input from "@/Pages/Auth/Components/Input";
import Label from "@/Pages/Auth/Components/Label";
import Button from "@/Pages/Auth/Components/Button";
import Link from "@/Pages/Auth/Components/Link";
import Card from "@/Pages/Auth/Components/Card";
import Heading from "@/Pages/Auth/Components/Heading";
import Form from "@/Pages/Auth/Components/Form";

import { registerUser } from "@/api/authService";
import { toastSuccess, toastError } from "@/Utils/Helpers/ToastHelpers";

const emptyForm = { nama: "", email: "", password: "", konfirmasi: "" };

const Register = () => {
  const navigate = useNavigate();

  const [form, setForm] = useState(emptyForm);
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!form.nama.trim() || !form.email.trim() || !form.password) {
      toastError("Semua field wajib diisi");
      return;
    }

    if (form.password.length < 6) {
      toastError("Password minimal 6 karakter");
      return;
    }

    if (form.password !== form.konfirmasi) {
      toastError("Konfirmasi password tidak sama");
      return;
    }

    try {
      setLoading(true);
      await registerUser({
        nama: form.nama.trim(),
        email: form.email.trim(),
        password: form.password,
      });
      toastSuccess("Registrasi berhasil, silakan login");
      setForm(emptyForm);
      navigate("/");
    } catch (err) {
      toastError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className="max-w-md">
      <Heading as="h2">Registrasi</Heading>

      <Form onSubmit={handleSubmit}>
        <div>
          <Label htmlFor="nama">Nama</Label>
          <Input
            id="nama"
            type="text"
            name="nama"
            autoComplete="name"
            value={form.nama}
            onChange={handleChange}
            placeholder="Masukkan nama lengkap"
            required
          />
        </div>

        <div>
          <Label htmlFor="email">Email</Label>
          <Input
            id="email"
            type="email"
            name="email"
            autoComplete="email"
            value={form.email}
            onChange={handleChange}
            placeholder="Masukkan email"
            required
          />
        </div>

        <div>
          <Label htmlFor="password">Password</Label>
          <Input
            id="password"
            type="password"
            name="password"
            autoComplete="new-password"
            value={form.password}
            onChange={handleChange}
            placeholder="Minimal 6 karakter"
            required
          />
        </div>

        <div>
          <Label htmlFor="konfirmasi">Konfirmasi Password</Label>
          <Input
            id="konfirmasi"
            type="password"
            name="konfirmasi"
            autoComplete="new-password"
            value={form.konfirmasi}
            onChange={handleChange}
            placeholder="Ulangi password"
            required
          />
        </div>

        <Button type="submit" className="w-full" disabled={loading}>
          {loading ? "Memproses..." : "Daftar"}
        </Button>
      </Form>

      <p className="text-sm text-center text-gray-600 mt-4">
        Sudah punya akun? <Link href="/">Login</Link>
      </p>
    </Card>
  );
};

export default Register;