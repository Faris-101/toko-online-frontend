import { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import api from "../utils/api";

function Home() {
  const [produk, setProduk] = useState([]);
  const [loading, setLoading] = useState(true);
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    fetchProduk();
  }, []);

  const fetchProduk = async () => {
    try {
      const res = await api.get("/produk");
      setProduk(res.data);
    } catch (err) {
      console.error("Gagal ambil produk:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const handleBeli = async (item) => {
    if (!user) {
      alert("Silakan login dulu!");
      navigate("/login");
      return;
    }

    try {
      const res = await api.post("/payment/token", {
        totalHarga: item.harga,
        items: [
          {
            produk_id: item.id,
            nama: item.nama,
            harga: item.harga,
            jumlah: 1,
          },
        ],
      });

      window.snap.pay(res.data.token, {
        onSuccess: () => alert("Pembayaran berhasil! 🎉"),
        onPending: () => alert("Menunggu pembayaran..."),
        onError: () => alert("Pembayaran gagal!"),
      });
    } catch (err) {
      alert("Gagal membuat transaksi");
      console.error("Gagal membuat transaksi:", err);
    }
  };

  return (
    <div style={{ maxWidth: "900px", margin: "0 auto", padding: "20px" }}>
      {/* Navbar */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          marginBottom: "30px",
        }}
      >
        <h2>🛒 Toko Online</h2>
        <div>
          {user ? (
            <>
              <span>Halo, {user.nama}! </span>
              {user.role === "admin" && (
                <Link to="/dashboard" style={{ marginRight: "10px" }}>
                  Dashboard
                </Link>
              )}
              <button onClick={handleLogout}>Logout</button>
            </>
          ) : (
            <>
              <Link to="/login" style={{ marginRight: "10px" }}>
                Login
              </Link>
              <Link to="/register">Daftar</Link>
            </>
          )}
        </div>
      </div>

      {/* Daftar Produk */}
      {loading ? (
        <p>Loading produk...</p>
      ) : produk.length === 0 ? (
        <p>Belum ada produk.</p>
      ) : (
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(3, 1fr)",
            gap: "20px",
          }}
        >
          {produk.map((item) => (
            <div
              key={item.id}
              style={{
                border: "1px solid #ddd",
                borderRadius: "8px",
                padding: "15px",
              }}
            >
              {item.foto && (
                <img
                  src={item.foto}
                  alt={item.nama}
                  style={{
                    width: "100%",
                    height: "150px",
                    objectFit: "cover",
                    borderRadius: "4px",
                  }}
                />
              )}
              <h4>{item.nama}</h4>
              <p style={{ color: "#666", fontSize: "14px" }}>
                {item.deskripsi}
              </p>
              <p style={{ fontWeight: "bold" }}>
                Rp {item.harga?.toLocaleString("id-ID")}
              </p>
              <p style={{ fontSize: "13px" }}>Stok: {item.stok}</p>
              <button
                onClick={() => handleBeli(item)}
                style={{
                  width: "100%",
                  padding: "8px",
                  background: "#007bff",
                  color: "white",
                  border: "none",
                  borderRadius: "4px",
                  cursor: "pointer",
                }}
              >
                Beli Sekarang
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default Home;