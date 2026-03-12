import React, { useState } from 'react';
import { Eye, EyeOff, UserPlus, X } from 'lucide-react';

const AddUserModal = ({ isOpen, onClose, onRefresh }) => {
    const [formData, setFormData] = useState({
        username: '',
        password: '',
        nama_lengkap: '',
        role: 'user'
    });
    const [showPassword, setShowPassword] = useState(false);

    if (!isOpen) return null;

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const response = await fetch('http://localhost:5000/api/users', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(formData)
            });
            const result = await response.json();
            if (response.ok) {
                alert("User baru berhasil ditambahkan! (੭˃ᴗ˂)੭");
                setFormData({ username: '', password: '', nama_lengkap: '', role: 'user' });
                onClose();
                onRefresh();
            } else {
                alert("Gagal: " + (result.message || result.error));
            }
        } catch (error) {
            alert("Terjadi kesalahan koneksi!");
        }
    };

    return (
        <div style={modalOverlayStyle}>
            <div style={modalContentStyle}>
                <div style={headerStyle}>
                    <h3 style={{ margin: 0, color: '#80c3dd' }}>₊˚⊹ Tambah User ₊˚⊹</h3>
                    <button onClick={onClose} style={{background:'none', border:'none', cursor:'pointer'}}><X size={20} /></button>
                </div>
                <form onSubmit={handleSubmit}>
                    <input type="text" placeholder="Nama Lengkap" style={inputStyle} required value={formData.nama_lengkap} onChange={(e) => setFormData({...formData, nama_lengkap: e.target.value})} />
                    <input type="text" placeholder="Username" style={inputStyle} required value={formData.username} onChange={(e) => setFormData({...formData, username: e.target.value})} />
                    <div style={{ position: 'relative' }}>
                        <input type={showPassword ? "text" : "password"} placeholder="Password" style={inputStyle} required value={formData.password} onChange={(e) => setFormData({...formData, password: e.target.value})} />
                        <button type="button" onClick={() => setShowPassword(!showPassword)} style={eyeButtonStyle}>
                            {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                        </button>
                    </div>
                    <select style={inputStyle} value={formData.role} onChange={(e) => setFormData({...formData, role: e.target.value})}>
                        <option value="admin">Admin</option>
                        <option value="kasir">Kasir</option>
                    </select>
                    <button type="submit" style={submitButtonStyle}>Simpan User</button>
                </form>
            </div>
        </div>
    );
};

const modalOverlayStyle = { position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 2000 };
const modalContentStyle = { backgroundColor: 'white', padding: '30px', borderRadius: '20px', width: '350px' };
const headerStyle = { display: 'flex', justifyContent: 'space-between', marginBottom: '20px' };
const inputStyle = { width: '100%', padding: '10px', margin: '10px 0', borderRadius: '8px', border: '1px solid #ddd', boxSizing: 'border-box' };
const eyeButtonStyle = { position: 'absolute', right: '10px', top: '20px', background: 'none', border: 'none', color: '#80c3dd', cursor: 'pointer' };
const submitButtonStyle = { width: '100%', padding: '12px', backgroundColor: '#80c3dd', color: 'white', border: 'none', borderRadius: '12px', cursor: 'pointer', marginTop: '10px', fontWeight: 'bold' };

export default AddUserModal;