import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';

const Products = () => {
    const navigate = useNavigate();
    const [products, setProducts] = useState([]);
    const [showModal, setShowModal] = useState(false);
    const [isEdit, setIsEdit] = useState(false);
    const [editId, setEditId] = useState(null);
    const [formData, setFormData] = useState({ 
    judul: '', harga: '', stok: '', image: '', penulis: '', penerbit: '', id_kategori: 1 });

    useEffect(() => {
        fetchProducts();
    }, []);

    const fetchProducts = async () => { 
        try {
            const response = await fetch('http://localhost:5000/api/products');
            const data = await response.json();
            setProducts(data);
        } catch (error) {
            console.error("Gagal ambil produk:", error);
        }
    };

    // FUNGSI SIMPAN & UPDATE 
    const handleSaveProduct = async (e) => {
    e.preventDefault();
    const url = isEdit ? `http://localhost:5000/api/products/${editId.toString().split(':')[0]}` : 'http://localhost:5000/api/products';
    const method = isEdit ? 'PUT' : 'POST';

    const cleanHarga = String(formData.harga).replace(',', '.');

    const cleanData = {
        ...formData,
        harga: parseFloat(cleanHarga), 
        stok: parseInt(formData.stok),
        id_kategori: parseInt(formData.id_kategori)
    };

    try {
        const response = await fetch(url, {
            method: method,
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(cleanData) 
        });
        
        if (response.ok) {
            alert(isEdit ? "Produk diperbarui! ✨" : "Produk ditambah! 📚");
            closeModal();
            fetchProducts();
        } else {
            const err = await response.json();
            alert("Gagal: " + (err.error || "Terjadi kesalahan"));
        }
    } catch (error) {
        console.error("Error:", error);
        alert("Gagal memproses data! Cek koneksi server.");
    }
};

    const handleEditClick = (p) => {
        setFormData({ 
            judul: p.judul, 
            harga: p.harga, 
            stok: p.stok, 
            image: p.image || '', 
            penulis: p.penulis || '',
            penerbit: p.penerbit || '',
            id_kategori: Number(p.id_kategori) || 1
        });
        setEditId(p.id_produk); 
        setIsEdit(true);
        setShowModal(true);
    };

    const deleteProduct = async (id) => {
        if (window.confirm("Hapus buku ini dari katalog? 🗑️")) {
            try {
                const response = await fetch(`http://localhost:5000/api/products/${id}`, { 
                    method: 'DELETE' 
                });

                if (response.ok) {
                    alert("Buku berhasil dihapus! ✨");
                    fetchProducts(); 
                } else {
                    const errorData = await response.json();
                    alert("Gagal: " + errorData.error);
                }
            } catch (error) {
                console.error("Error hapus:", error);
                alert("Terjadi kesalahan koneksi ke server.");
            }
        }
    };

    const closeModal = () => {
        setShowModal(false);
        setIsEdit(false);
        setEditId(null);
        setFormData({ judul: '', harga: '', stok: '', image: '', penulis: '', penerbit: '', id_kategori: 1 });
        };

    return (
        <div style={{ backgroundColor: '#f0f8ff', minHeight: '100vh', padding: '40px', fontFamily: "'Poppins', sans-serif" }}>
            <button onClick={() => navigate('/dashboard')} style={backBtnStyle}>← Kembali</button>

            <div style={containerStyle}>
                <div style={headerStyle}>
                    <h2 style={{ color: '#80c3dd', margin: 0 }}>Kelola Stok Buku</h2>
                    <button onClick={() => { setIsEdit(false); setShowModal(true); }} style={addBtnStyle}>+ Tambah Buku</button>
                </div>

                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                    <thead>
                        <tr style={{ backgroundColor: '#f9f9f9' }}>
                            <th style={tableHeaderStyle}>No</th>
                            <th style={tableHeaderStyle}>Judul</th>
                            <th style={tableHeaderStyle}>Harga</th>
                            <th style={tableHeaderStyle}>Stok</th>
                            <th style={tableHeaderStyle}>Aksi</th>
                        </tr>
                    </thead>
                    <tbody>
                        {products.map((p, index) => (
                            <tr key={p.id_produk} style={{ borderBottom: '1px solid #eee' }}>
                                <td style={tableCellStyle}>{index + 1}</td>
                                <td style={tableCellStyle}>{p.judul}</td>
                                <td style={tableCellStyle}>Rp {Number(p.harga).toLocaleString()}</td>
                                <td style={tableCellStyle}>{p.stok}</td>
                                <td style={tableCellStyle}>
                                    <button onClick={() => handleEditClick(p)} style={{ color: '#80c3dd', border: 'none', background: 'none', cursor: 'pointer', fontWeight: 'bold', marginRight: '10px' }}>Edit</button>
                                    <button onClick={() => deleteProduct(p.id_produk)} style={{ color: '#ff4d4d', border: 'none', background: 'none', cursor: 'pointer', fontWeight: 'bold' }}>Hapus</button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {showModal && (
                <div style={modalOverlayStyle}>
                    <div style={modalStyle}>
                        <h3 style={{ color: '#80c3dd' }}>{isEdit ? "Edit Data Buku" : "Tambah Buku Baru"}</h3>
                        <form onSubmit={handleSaveProduct}>
                            <input type="text" placeholder="Judul Buku" style={inputStyle} value={formData.judul} required onChange={(e) => setFormData({...formData, judul: e.target.value})} />
                            <input type="number" placeholder="Harga" style={inputStyle} value={formData.harga} required onChange={(e) => setFormData({...formData, harga: e.target.value})} />
                            <input type="number" placeholder="Stok" style={inputStyle} value={formData.stok} required onChange={(e) => setFormData({...formData, stok: e.target.value})} />
                            <input type="text" placeholder="URL Gambar Cover" style={inputStyle} value={formData.image} onChange={(e) => setFormData({...formData, image: e.target.value})} />
                            <input type="text" placeholder="Penulis" style={inputStyle} value={formData.penulis} onChange={(e) => setFormData({...formData, penulis: e.target.value})} />
                            <input type="text" placeholder="Penerbit" style={inputStyle} value={formData.penerbit} onChange={(e) => setFormData({...formData, penerbit: e.target.value})} />
                            <select style={inputStyle} value={formData.id_kategori} onChange={(e) => setFormData({...formData, id_kategori: Number(e.target.value)})}>
                                <option value="1">Romansa</option>
                                <option value="2">Sejarah</option>
                                <option value="3">Filsafat</option>
                                <option value="4">Self Improvement</option>
                            </select>
                            <div style={{ marginTop: '20px' }}>
                                <button type="submit" style={saveBtnStyle}>{isEdit ? "Update" : "Simpan"}</button>
                                <button type="button" onClick={closeModal} style={cancelBtnStyle}>Batal</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

// Styles 
const backBtnStyle = { marginBottom: '20px', border: 'none', background: 'none', cursor: 'pointer', color: '#80c3dd', fontWeight: 'bold' };
const containerStyle = { backgroundColor: 'white', padding: '30px', borderRadius: '15px', boxShadow: '0 4px 15px rgba(0,0,0,0.05)' };
const headerStyle = { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px' };
const addBtnStyle = { backgroundColor: '#80c3dd', color: 'white', border: 'none', padding: '10px 20px', borderRadius: '10px', cursor: 'pointer', fontWeight: 'bold' };
const tableHeaderStyle = { padding: '15px', textAlign: 'center', color: '#555' };
const tableCellStyle = { padding: '15px', textAlign: 'center', color: '#666' };
const modalOverlayStyle = { position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1000 };
const modalStyle = { backgroundColor: 'white', padding: '30px', borderRadius: '15px', width: '400px', textAlign: 'center' };
const inputStyle = { width: '100%', padding: '10px', margin: '10px 0', borderRadius: '8px', border: '1px solid #ddd', boxSizing: 'border-box' };
const saveBtnStyle = { border: 'none', padding: '10px 20px', borderRadius: '8px', color: 'white', cursor: 'pointer', fontWeight: 'bold', backgroundColor: '#80c3dd' };
const cancelBtnStyle = { border: 'none', padding: '10px 20px', borderRadius: '8px', color: 'white', cursor: 'pointer', fontWeight: 'bold', backgroundColor: '#ccc', marginLeft: '10px' };

export default Products;