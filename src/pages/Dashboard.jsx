import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import api from "../utils/api";

function Dashboard() {
  const [produk, setProduk] = useState([]);
  const [form, setForm] = useState({
    nama: "",
    deskripsi: "",
    harga: "",
    stok: "",
  });
  const [foto, setFoto] = useState(null);
  const [loading, setLoading] = useState(false);
  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!user || user.role !== "admin") {
      navigate("/");
      return;
    }

    fetchProduk();
  }, [navigate, user]);

  const fetchProduk = async () => {
    const res = await api.get("/produk");
    setProduk(res.data);
  };

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const formData = new FormData();
      formData.append("nama", form.nama);
      formData.append("deskripsi", form.deskripsi);
      formData.append("harga", form.harga);
      formData.append("stok", form.stok);

      if (foto) {
        formData.append("foto", foto);
      }

      await api.post("/produk", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      alert("Produk berhasil ditambahkan!");
      setForm({ nama: "", deskripsi: "", harga: "", stok: "" });
      setFoto(null);
      fetchProduk();
    } catch (err) {
      alert("Gagal tambah produk");
      console.error("Gagal tambah produk:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleHapus = async (id) => {
    if (!window.confirm("Yakin hapus produk ini?")) return;

    try {
      await api.delete(`/produk/${id}`);
      fetchProduk();
    } catch (err) {
      alert("Gagal hapus produk");
      console.error("Gagal hapus produk:", err);
    }
  };

  return (
    <div style={{ maxWidth: "900px", margin: "0 auto", padding: "20px" }}>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          marginBottom: "20px",
        }}
      >
        <h2>Dashboard Admin</h2>
        <button onClick={() => navigate("/")}>Kembali ke Toko</button>
      </div>

      <div
        style={{
          border: "1px solid #ddd",
          borderRadius: "8px",
          padding: "20px",
          marginBottom: "30px",
        }}
      >
        <h3>Tambah Produk Baru</h3>
        <form onSubmit={handleSubmit}>
          <div style={{ marginBottom: "10px" }}>
            <input
              type="text"
              name="nama"
              placeholder="Nama produk"
              value={form.nama}
              onChange={handleChange}
              style={{ width: "100%", padding: "8px" }}
            />
          </div>
          <div style={{ marginBottom: "10px" }}>
            <input
              type="text"
              name="deskripsi"
              placeholder="Deskripsi"
              value={form.deskripsi}
              onChange={handleChange}
              style={{ width: "100%", padding: "8px" }}
            />
          </div>
          <div style={{ marginBottom: "10px" }}>
            <input
              type="number"
              name="harga"
              placeholder="Harga"
              value={form.harga}
              onChange={handleChange}
              style={{ width: "100%", padding: "8px" }}
            />
          </div>
          <div style={{ marginBottom: "10px" }}>
            <input
              type="number"
              name="stok"
              placeholder="Stok"
              value={form.stok}
              onChange={handleChange}
              style={{ width: "100%", padding: "8px" }}
            />
          </div>
          <div style={{ marginBottom: "10px" }}>
            <input
              type="file"
              accept="image/*"
              onChange={(e) => setFoto(e.target.files[0])}
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            style={{ padding: "10px 20px" }}
          >
            {loading ? "Loading..." : "Tambah Produk"}
          </button>
        </form>
      </div>

      <h3>Daftar Produk</h3>
      <table style={{ width: "100%", borderCollapse: "collapse" }}>
        <thead>
          <tr style={{ background: "#f5f5f5" }}>
            <th style={{ padding: "10px", border: "1px solid #ddd" }}>Nama</th>
            <th style={{ padding: "10px", border: "1px solid #ddd" }}>Harga</th>
            <th style={{ padding: "10px", border: "1px solid #ddd" }}>Stok</th>
            <th style={{ padding: "10px", border: "1px solid #ddd" }}>Aksi</th>
          </tr>
        </thead>
        <tbody>
          {produk.map((item) => (
            <tr key={item.id}>
              <td style={{ padding: "10px", border: "1px solid #ddd" }}>
                {item.nama}
              </td>
              <td style={{ padding: "10px", border: "1px solid #ddd" }}>
                Rp {item.harga?.toLocaleString("id-ID")}
              </td>
              <td style={{ padding: "10px", border: "1px solid #ddd" }}>
                {item.stok}
              </td>
              <td style={{ padding: "10px", border: "1px solid #ddd" }}>
                <button
                  onClick={() => handleHapus(item.id)}
                  style={{
                    background: "red",
                    color: "white",
                    border: "none",
                    padding: "5px 10px",
                    cursor: "pointer",
                    borderRadius: "4px",
                  }}
                >
                  Hapus
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default Dashboard;
