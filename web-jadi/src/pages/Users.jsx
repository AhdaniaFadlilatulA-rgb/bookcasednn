import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import AddUserModal from '../components/AddUserModal';

const Users = () => {
    const navigate = useNavigate();
    const [users, setUsers] = useState([]);
    const [showModal, setShowModal] = useState(false);
    const token = localStorage.getItem('token');

    useEffect(() => {
        if (!token) {
            navigate('/');
        } else {
            fetchUsers();
        }
    }, [token, navigate]);

    const fetchUsers = async () => {
        try {
            const response = await fetch('http://localhost:5000/api/users');
            const data = await response.json();
            setUsers(Array.isArray(data) ? data : []);
        } catch (error) {
            console.error('Gagal ambil user:', error);
        }
    };

    const toggleStatus = async (id, currentStatus) => {
        try {
            await fetch(`http://localhost:5000/api/users/status/${id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ currentStatus })
            });
            fetchUsers();
        } catch (error) {
            alert('Gagal ubah status');
        }
    };

    return (
        <div style={containerStyle}>
            <div style={navStyle}>
                <button onClick={() => navigate('/dashboard')} style={backButtonStyle}>
                    ↩ Kembali ke Dashboard
                </button>
                <button onClick={() => setShowModal(true)} style={addButtonStyle}>
                    + Tambah User Baru
                </button>
            </div>

            <div style={cardStyle}>
                <h2 style={headerStyle}>👥 Kelola User</h2>
                <div style={tableWrapperStyle}>
                    <table style={tableStyle}>
                        <thead>
                            <tr style={theadStyle}>
                                <th style={thStyle}>No</th>
                                <th style={thStyle}>Username</th>
                                <th style={thStyle}>Role</th>
                                <th style={thStyle}>Status</th>
                                <th style={thStyle}>Aksi</th>
                            </tr>
                        </thead>
                        <tbody>
                            {users.length > 0 ? (
                                users.map((u, index) => (
                                    <tr key={u.id_user || index} style={trStyle}>
                                        <td style={tdStyle}>{index + 1}</td>
                                        <td style={{...tdStyle, fontWeight: '600'}}>{u.username}</td>
                                        <td style={tdStyle}>
                                            <span style={roleBadgeStyle(u.role)}>{u.role}</span>
                                        </td>
                                        <td style={tdStyle}>
                                            <span style={statusBadgeStyle(u.status)}>{u.status || 'Aktif'}</span>
                                        </td>
                                        <td style={tdStyle}>
                                            <button 
                                                onClick={() => toggleStatus(u.id_user, u.status)}
                                                style={actionButtonStyle(u.status)}
                                            >
                                                {u.status === 'Aktif' ? 'Nonaktifkan' : 'Aktifkan'}
                                            </button>
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr><td colSpan="5" style={tdEmptyStyle}>Data user tidak ditemukan.</td></tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            <AddUserModal 
                isOpen={showModal} 
                onClose={() => setShowModal(false)} 
                onRefresh={fetchUsers} 
            />
        </div>
    );
};

// --- STYLES ---
const containerStyle = { padding: '40px 20px', backgroundColor: '#f8f9fa', minHeight: '100vh', fontFamily: "'Poppins', sans-serif" };
const navStyle = { display: 'flex', justifyContent: 'space-between', maxWidth: '1000px', margin: '0 auto 20px auto' };
const backButtonStyle = { padding: '10px 20px', backgroundColor: '#6c757d', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: '600' };
const addButtonStyle = { padding: '10px 20px', backgroundColor: '#08878b', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: '600' };
const cardStyle = { maxWidth: '1000px', margin: '0 auto', backgroundColor: 'white', borderRadius: '12px', boxShadow: '0 4px 20px rgba(0,0,0,0.08)', overflow: 'hidden' };
const headerStyle = { textAlign: 'center', padding: '25px', margin: 0, backgroundColor: '#80c3dd', color: 'white' };
const tableWrapperStyle = { overflowX: 'auto', padding: '20px' };
const tableStyle = { width: '100%', borderCollapse: 'collapse' };
const theadStyle = { borderBottom: '2px solid #eee' };
const thStyle = { padding: '15px', textAlign: 'center', color: '#666', fontWeight: '600' };
const trStyle = { borderBottom: '1px solid #f2f2f2' };
const tdStyle = { padding: '15px', textAlign: 'center', color: '#444' };
const roleBadgeStyle = (role) => ({ padding: '4px 12px', borderRadius: '20px', fontSize: '12px', fontWeight: 'bold', backgroundColor: role === 'admin' ? '#e3f2fd' : '#f3e5f5', color: role === 'admin' ? '#1976d2' : '#7b1fa2' });
const statusBadgeStyle = (status) => ({ padding: '4px 12px', borderRadius: '20px', fontSize: '12px', fontWeight: 'bold', backgroundColor: status === 'Aktif' ? '#e8f5e9' : '#ffebee', color: status === 'Aktif' ? '#2e7d32' : '#c62828' });
const actionButtonStyle = (status) => ({ padding: '8px 16px', backgroundColor: status === 'Aktif' ? '#ff4d4d' : '#28a745', color: 'white', border: 'none', borderRadius: '6px', cursor: 'pointer', fontSize: '12px', fontWeight: '600' });
const tdEmptyStyle = { padding: '30px', textAlign: 'center', color: '#999' };

export default Users;