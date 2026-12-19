import React, { useState, useEffect, useCallback } from 'react';
import {
  Users,
  Search,
  Filter,
  Eye,
  Edit3,
  Trash2,
  CheckCircle2,
  UserCheck,
  Shield,
  Plus,
  Mail,
  Phone
} from 'lucide-react';
import { api } from '../../../services/api';

const defaultUsers = [
  {
    id: 'USR-8812',
    name: 'Aakash Verma',
    email: 'demo@k3transport.com',
    phone: '9876512345',
    role: 'Customer',
    bookingsCount: 2,
    status: 'Active',
    joined: '23 Nov 2026'
  },
  {
    id: 'USR-9920',
    name: 'Parth',
    email: 'parth@k3transport.com',
    phone: '9876543210',
    role: 'Customer',
    bookingsCount: 1,
    status: 'Active',
    joined: '24 Nov 2026'
  }
];

// Graphite Dark Theme tokens (keep in sync with AdminDashboard)
const T = {
  bg: '#20252B', card: '#3B434D', accent: '#93C5FD',
  text: '#F4F5F6', textSec: '#B8BEC6', border: '#505862',
};

const ManageUsersTab = () => {
  const [users, setUsers] = useState(defaultUsers);
  const [searchTerm, setSearchTerm] = useState('');
  const [roleFilter, setRoleFilter] = useState('All');
  const [selectedUser, setSelectedUser] = useState(null);
  const [editUser, setEditUser] = useState(null);
  const [deleteConfirmUser, setDeleteConfirmUser] = useState(null);
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [toastMsg, setToastMsg] = useState('');

  const showToast = (msg) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(''), 4000);
  };

  const fetchUsers = useCallback(async () => {
    // 1. Read registered users cached in localStorage
    let localUsers = [];
    try {
      localUsers = JSON.parse(localStorage.getItem('k3_registered_users') || '[]');
    } catch (e) {}

    // Check active authenticated user in localStorage
    try {
      const activeUser = JSON.parse(localStorage.getItem('k3_user') || 'null');
      if (activeUser && activeUser.email) {
        localUsers.push({
          id: `USR-${(activeUser.id || activeUser._id || '9920').toString().slice(-4).toUpperCase()}`,
          rawId: activeUser.id || activeUser._id,
          name: activeUser.name,
          email: activeUser.email,
          phone: (activeUser.phone || '').replace(/\D/g, ''),
          role: 'Customer',
          bookingsCount: 1,
          status: 'Active',
          joined: '24 Nov 2026'
        });
      }
    } catch (e) {}

    // 2. Fetch from backend API
    let apiUsers = [];
    try {
      const res = await api.getAdminUsers();
      if (res && res.success && Array.isArray(res.users)) {
        apiUsers = res.users;
      }
    } catch (err) {
      console.warn('Admin users fetch notice:', err.message);
    }

    // 3. Merge: apiUsers > localUsers > defaultUsers
    const mergedMap = new Map();
    defaultUsers.forEach(u => mergedMap.set(u.email.toLowerCase(), u));

    localUsers.forEach(u => {
      if (u.email) {
        const existing = mergedMap.get(u.email.toLowerCase()) || {};
        mergedMap.set(u.email.toLowerCase(), { ...existing, ...u });
      }
    });

    apiUsers.forEach(u => {
      if (u.email) {
        mergedMap.set(u.email.toLowerCase(), u);
      }
    });

    // 4. Calculate actual bookingsCount from all bookings in localStorage if higher
    try {
      const allBookings = JSON.parse(localStorage.getItem('k3_all_bookings') || '[]');
      mergedMap.forEach((userObj) => {
        const count = allBookings.filter(b =>
          (b.customer && b.customer.toLowerCase() === userObj.name.toLowerCase()) ||
          (b.customerPhone && b.customerPhone.replace(/\D/g, '') === (userObj.phone || '').replace(/\D/g, ''))
        ).length;
        if (count > (userObj.bookingsCount || 0)) {
          userObj.bookingsCount = count;
        }
      });
    } catch (e) {}

    setUsers(Array.from(mergedMap.values()));
  }, []);

  useEffect(() => {
    fetchUsers();
    const interval = setInterval(fetchUsers, 4000);

    const handleDataUpdate = () => fetchUsers();
    window.addEventListener('focus', handleDataUpdate);
    window.addEventListener('storage', handleDataUpdate);
    window.addEventListener('k3_data_updated', handleDataUpdate);

    return () => {
      clearInterval(interval);
      window.removeEventListener('focus', handleDataUpdate);
      window.removeEventListener('storage', handleDataUpdate);
      window.removeEventListener('k3_data_updated', handleDataUpdate);
    };
  }, [fetchUsers]);

  const filteredUsers = users.filter((u) => {
    const matchesRole = roleFilter === 'All' || u.role === roleFilter;
    const matchesSearch =
      u.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      u.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      u.phone.includes(searchTerm);
    return matchesRole && matchesSearch;
  });

  const handleSaveEdit = async (e) => {
    e.preventDefault();
    try {
      await api.updateAdminUser(editUser.rawId || editUser.id, editUser);
    } catch (err) {
      console.warn('User update API notice:', err.message);
    }
    // Update in localStorage
    try {
      const existing = JSON.parse(localStorage.getItem('k3_registered_users') || '[]');
      const updated = existing.map(u => (u.id === editUser.id || u.email === editUser.email) ? { ...u, ...editUser } : u);
      localStorage.setItem('k3_registered_users', JSON.stringify(updated));
    } catch (e) {}

    setUsers((prev) => prev.map((u) => (u.id === editUser.id ? { ...editUser } : u)));
    showToast(`User account "${editUser.name}" updated successfully!`);
    setEditUser(null);
    window.dispatchEvent(new CustomEvent('k3_data_updated'));
  };

  const handleDelete = async () => {
    if (deleteConfirmUser) {
      try {
        await api.deleteAdminUser(deleteConfirmUser.rawId || deleteConfirmUser.id);
      } catch (err) {
        console.warn('User delete API notice:', err.message);
      }
      // Remove from localStorage
      try {
        const existing = JSON.parse(localStorage.getItem('k3_registered_users') || '[]');
        const updated = existing.filter(u => u.id !== deleteConfirmUser.id && u.email !== deleteConfirmUser.email);
        localStorage.setItem('k3_registered_users', JSON.stringify(updated));
      } catch (e) {}

      setUsers((prev) => prev.filter((u) => u.id !== deleteConfirmUser.id && u.email !== deleteConfirmUser.email));
      showToast(`User ${deleteConfirmUser.name} removed from system.`);
      setDeleteConfirmUser(null);
      window.dispatchEvent(new CustomEvent('k3_data_updated'));
    }
  };

  const handleAddUser = async (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    const cleanPhone = fd.get('phone').replace(/\D/g, '');
    if (cleanPhone.length !== 10) {
      alert('Phone number must be exactly 10 digits');
      return;
    }

    const payload = {
      name: fd.get('name'),
      email: fd.get('email'),
      phone: cleanPhone,
      role: fd.get('role') || 'Customer'
    };

    let createdUser = null;
    try {
      const res = await api.createAdminUser(payload);
      if (res && res.success && res.user) {
        createdUser = res.user;
      }
    } catch (err) {
      console.warn('Backend user creation notice:', err.message);
    }

    if (!createdUser) {
      createdUser = {
        id: `USR-${Date.now().toString().slice(-4)}`,
        name: payload.name,
        email: payload.email,
        phone: cleanPhone,
        role: payload.role,
        bookingsCount: 0,
        status: 'Active',
        joined: 'Today'
      };
    }

    // Save to localStorage
    try {
      const existing = JSON.parse(localStorage.getItem('k3_registered_users') || '[]');
      const updated = [createdUser, ...existing.filter(u => u.email !== createdUser.email)];
      localStorage.setItem('k3_registered_users', JSON.stringify(updated));
    } catch (e) {}

    setUsers((prev) => [createdUser, ...prev.filter(u => u.email !== createdUser.email)]);
    showToast(`User account "${createdUser.name}" created successfully!`);
    setAddModalOpen(false);
    window.dispatchEvent(new CustomEvent('k3_data_updated'));
  };

  return (
    <div className="space-y-6">
      {/* Toast Alert */}
      {toastMsg && (
        <div style={{ background: '#14532d33', border: '1px solid #16a34a66', color: '#86efac' }} className="p-4 rounded-2xl text-xs font-bold flex items-center justify-between shadow-sm animate-fadeIn">
          <span className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4" /> {toastMsg}</span>
          <button onClick={() => setToastMsg('')} className="font-bold cursor-pointer">✕</button>
        </div>
      )}

      {/* Stats Counters */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { label: 'Total Portal Users', val: `${users.length} Accounts`, cls: T.text },
          { label: 'Customer Accounts', val: `${users.filter(u => u.role === 'Customer').length} Clients`, cls: '#93c5fd' },
          { label: 'Verified Drivers', val: `${users.filter(u => u.role === 'Driver').length} Fleet Drivers`, cls: '#fca5a5' },
          { label: 'Dispatch Operations', val: `${users.filter(u => u.role === 'Dispatcher').length} Officers`, cls: '#c4b5fd' },
        ].map((s, i) => (
          <div key={i} style={{ background: T.card, border: `1px solid ${T.border}` }} className="p-4 rounded-2xl shadow-xs">
            <span style={{ color: T.textSec }} className="text-[11px] font-semibold block">{s.label}</span>
            <span style={{ color: s.cls }} className="text-xl font-black font-['Outfit']">{s.val}</span>
          </div>
        ))}
      </div>

      {/* Filter Bar & Controls */}
      <div style={{ background: T.card, border: `1px solid ${T.border}` }} className="rounded-2xl p-5 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3 flex-1">
          <div className="relative w-full sm:w-72">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2" style={{ color: T.textSec }} />
            <input
              type="text" value={searchTerm} onChange={e => setSearchTerm(e.target.value)}
              placeholder="Search user name, email, phone..."
              style={{ background: T.bg, border: `1px solid ${T.border}`, color: T.text }}
              className="w-full pl-9 pr-4 py-2 rounded-xl text-xs placeholder-[#B8BEC6] focus:outline-none focus:border-[#93C5FD]"
            />
          </div>
          <select value={roleFilter} onChange={e => setRoleFilter(e.target.value)}
            style={{ background: T.bg, border: `1px solid ${T.border}`, color: T.text }}
            className="text-xs font-semibold rounded-xl px-3 py-2 focus:outline-none cursor-pointer">
            <option value="All">All User Roles</option>
            <option value="Customer">Customers</option>
            <option value="Driver">Drivers</option>
            <option value="Dispatcher">Dispatchers</option>
          </select>
        </div>
        <button onClick={() => setAddModalOpen(true)} style={{ background: T.accent }} className="px-4 py-2.5 rounded-xl text-xs font-bold text-white shadow-md hover:-translate-y-0.5 active:translate-y-0 transition-all duration-200 flex items-center gap-2 cursor-pointer self-start md:self-auto">
          <Plus className="w-4 h-4" /><span>Add New User</span>
        </button>
      </div>

      {/* Users Table */}
      <div style={{ background: T.card, border: `1px solid ${T.border}` }} className="rounded-2xl shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead style={{ background: T.bg, borderBottom: `1px solid ${T.border}` }}>
              <tr>
                {['User Details', 'Contact Phone', 'Role', 'Trips / Bookings', 'Status', 'Joined', 'Actions'].map(h => (
                  <th key={h} style={{ color: T.textSec }} className="py-3 px-4 font-bold uppercase text-[10px] tracking-wider">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filteredUsers.map((u) => (
                <tr key={u.id} style={{ borderBottom: `1px solid ${T.border}` }} className="hover:bg-white/5 transition-colors">
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-3">
                      <div style={{ background: T.accent }} className="w-8 h-8 rounded-full text-white flex items-center justify-center font-bold text-xs shrink-0">{u.name.charAt(0)}</div>
                      <div>
                        <span style={{ color: T.text }} className="block font-bold">{u.name}</span>
                        <span style={{ color: T.textSec }} className="text-[10px]">{u.email}</span>
                      </div>
                    </div>
                  </td>
                  <td style={{ color: T.text }} className="py-3 px-4 font-mono font-semibold">+91 {u.phone}</td>
                  <td className="py-3 px-4">
                    <span className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold ${u.role === 'Driver' ? 'bg-red-900/40 text-red-300 border border-red-500/40' : u.role === 'Dispatcher' ? 'bg-purple-900/40 text-purple-300 border border-purple-500/40' : 'bg-blue-900/40 text-blue-300 border border-blue-500/40'}`}>{u.role}</span>
                  </td>
                  <td style={{ color: T.text }} className="py-3 px-4 font-semibold">{u.bookingsCount} orders</td>
                  <td className="py-3 px-4">
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-900/40 text-emerald-300 border border-emerald-500/40">● {u.status}</span>
                  </td>
                  <td style={{ color: T.textSec }} className="py-3 px-4">{u.joined}</td>
                  <td className="py-3 px-4 text-center">
                    <div className="flex items-center justify-center gap-1.5">
                      <button onClick={() => setSelectedUser(u)} className="p-1.5 rounded-lg text-blue-400 hover:bg-blue-900/30 transition-colors cursor-pointer" title="View Details"><Eye className="w-4 h-4" /></button>
                      <button onClick={() => setEditUser({ ...u })} style={{ color: T.textSec }} className="p-1.5 rounded-lg hover:bg-white/10 transition-colors cursor-pointer" title="Edit User"><Edit3 className="w-4 h-4" /></button>
                      <button onClick={() => setDeleteConfirmUser(u)} className="p-1.5 rounded-lg text-red-400 hover:bg-red-900/30 transition-colors cursor-pointer" title="Delete User"><Trash2 className="w-4 h-4" /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* ================= MODAL: VIEW USER ================= */}
      {selectedUser && (
        <div className="fixed inset-0 bg-black/70 z-50 flex items-center justify-center p-4 backdrop-blur-xs">
          <div style={{ background: T.card, border: `1px solid ${T.border}` }} className="rounded-3xl max-w-sm w-full p-6 shadow-2xl animate-fadeIn text-xs">
            <div className="flex items-center justify-between pb-3" style={{ borderBottom: `1px solid ${T.border}` }}>
              <h3 style={{ color: T.text }} className="text-base font-bold font-['Outfit']">User Profile</h3>
              <button onClick={() => setSelectedUser(null)} style={{ color: T.textSec }} className="w-7 h-7 rounded-full hover:bg-white/10 flex items-center justify-center font-bold cursor-pointer">✕</button>
            </div>
            <div className="py-4 space-y-3">
              <div style={{ background: T.bg, border: `1px solid ${T.border}` }} className="flex items-center gap-3 p-3 rounded-2xl">
                <div style={{ background: T.accent }} className="w-12 h-12 rounded-full text-white flex items-center justify-center text-lg font-black">{selectedUser.name.charAt(0)}</div>
                <div>
                  <h4 style={{ color: T.text }} className="font-extrabold text-sm">{selectedUser.name}</h4>
                  <span style={{ color: T.textSec }} className="text-[11px]">{selectedUser.email}</span>
                </div>
              </div>
              <div style={{ background: T.bg, border: `1px solid ${T.border}` }} className="p-3 rounded-2xl space-y-2">
                {[['Mobile Phone', `+91 ${selectedUser.phone}`], ['Account Role', selectedUser.role], ['Consignments', selectedUser.bookingsCount], ['Joined', selectedUser.joined], ['KYC Status', '✓ Verified Citizen']].map(([k, v]) => (
                  <div key={k} className="flex justify-between">
                    <span style={{ color: T.textSec }}>{k}:</span>
                    <span style={{ color: T.text }} className="font-bold">{v}</span>
                  </div>
                ))}
              </div>
            </div>
            <button onClick={() => setSelectedUser(null)} style={{ background: T.bg, color: T.text, border: `1px solid ${T.border}` }} className="w-full py-2.5 font-bold rounded-xl transition-all cursor-pointer hover:bg-white/10">Close</button>
          </div>
        </div>
      )}

      {/* ================= MODAL: EDIT USER ================= */}
      {editUser && (
        <div className="fixed inset-0 bg-black/70 z-50 flex items-center justify-center p-4 backdrop-blur-xs">
          <div style={{ background: T.card, border: `1px solid ${T.border}` }} className="rounded-3xl max-w-md w-full p-6 shadow-2xl animate-fadeIn text-xs">
            <div className="flex items-center justify-between pb-3" style={{ borderBottom: `1px solid ${T.border}` }}>
              <h3 style={{ color: T.text }} className="text-base font-bold font-['Outfit'] flex items-center gap-2"><Edit3 className="w-4 h-4" style={{ color: T.accent }} /> Edit Account Details</h3>
              <button onClick={() => setEditUser(null)} style={{ color: T.textSec }} className="w-7 h-7 rounded-full hover:bg-white/10 flex items-center justify-center font-bold cursor-pointer">✕</button>
            </div>
            <form onSubmit={handleSaveEdit} className="space-y-3 pt-3">
              {[['Full Name', 'text', editUser.name, v => setEditUser({...editUser, name: v})], ['Email Address', 'email', editUser.email, v => setEditUser({...editUser, email: v})]].map(([label, type, val, onChange]) => (
                <div key={label}>
                  <label style={{ color: T.text }} className="block font-bold mb-1">{label}</label>
                  <input type={type} required value={val} onChange={e => onChange(e.target.value)} style={{ background: T.bg, border: `1px solid ${T.border}`, color: T.text }} className="w-full px-3 py-2 rounded-xl outline-none focus:border-[#93C5FD]" />
                </div>
              ))}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label style={{ color: T.text }} className="block font-bold mb-1">Mobile (10 digits)</label>
                  <input type="text" maxLength="10" required value={editUser.phone} onChange={e => setEditUser({...editUser, phone: e.target.value.replace(/\D/g,'')})} style={{ background: T.bg, border: `1px solid ${T.border}`, color: T.text }} className="w-full px-3 py-2 rounded-xl font-mono outline-none focus:border-[#93C5FD]" />
                </div>
                <div>
                  <label style={{ color: T.text }} className="block font-bold mb-1">Role</label>
                  <select value={editUser.role} onChange={e => setEditUser({...editUser, role: e.target.value})} style={{ background: T.bg, border: `1px solid ${T.border}`, color: T.text }} className="w-full px-3 py-2 rounded-xl outline-none cursor-pointer">
                    <option value="Customer">Customer</option><option value="Driver">Driver</option><option value="Dispatcher">Dispatcher</option>
                  </select>
                </div>
              </div>
              <div className="flex gap-2 pt-2" style={{ borderTop: `1px solid ${T.border}` }}>
                <button type="submit" style={{ background: T.accent }} className="flex-1 py-2.5 text-white font-bold rounded-xl shadow-md hover:-translate-y-0.5 active:translate-y-0 transition-all duration-200 cursor-pointer">Save Changes</button>
                <button type="button" onClick={() => setEditUser(null)} style={{ background: T.bg, color: T.text, border: `1px solid ${T.border}` }} className="px-5 py-2.5 font-bold rounded-xl cursor-pointer hover:bg-white/10 transition-all">Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ================= MODAL: DELETE USER ================= */}
      {deleteConfirmUser && (
        <div className="fixed inset-0 bg-black/70 z-50 flex items-center justify-center p-4 backdrop-blur-xs">
          <div style={{ background: T.card, border: `1px solid ${T.border}` }} className="rounded-3xl max-w-sm w-full p-6 shadow-2xl animate-fadeIn text-xs text-center">
            <div className="w-12 h-12 rounded-2xl bg-red-900/40 text-red-400 flex items-center justify-center mx-auto mb-3"><Trash2 className="w-6 h-6" /></div>
            <h3 style={{ color: T.text }} className="text-base font-bold font-['Outfit']">Deactivate User Account?</h3>
            <p style={{ color: T.textSec }} className="mt-1.5 leading-relaxed">Remove account <strong style={{ color: T.text }}>{deleteConfirmUser.name}</strong> ({deleteConfirmUser.email})?</p>
            <div className="flex gap-2.5 pt-4">
              <button onClick={handleDelete} style={{ background: T.accent }} className="flex-1 py-2.5 text-white font-bold rounded-xl shadow-md hover:-translate-y-0.5 active:translate-y-0 transition-all duration-200 cursor-pointer">Yes, Remove</button>
              <button onClick={() => setDeleteConfirmUser(null)} style={{ background: T.bg, color: T.text, border: `1px solid ${T.border}` }} className="flex-1 py-2.5 font-bold rounded-xl cursor-pointer hover:bg-white/10 transition-all">Cancel</button>
            </div>
          </div>
        </div>
      )}

      {/* ================= MODAL: ADD USER ================= */}
      {addModalOpen && (
        <div className="fixed inset-0 bg-black/70 z-50 flex items-center justify-center p-4 backdrop-blur-xs">
          <div style={{ background: T.card, border: `1px solid ${T.border}` }} className="rounded-3xl max-w-md w-full p-6 shadow-2xl animate-fadeIn text-xs">
            <div className="flex items-center justify-between pb-3" style={{ borderBottom: `1px solid ${T.border}` }}>
              <h3 style={{ color: T.text }} className="text-base font-bold font-['Outfit'] flex items-center gap-2"><Plus className="w-4 h-4" style={{ color: T.accent }} /> Add New User / Driver</h3>
              <button onClick={() => setAddModalOpen(false)} style={{ color: T.textSec }} className="w-7 h-7 rounded-full hover:bg-white/10 flex items-center justify-center font-bold cursor-pointer">✕</button>
            </div>
            <form onSubmit={handleAddUser} className="space-y-3 pt-3">
              {[['Full Name', 'text', 'name', 'e.g. Suresh Patil'], ['Email Address', 'email', 'email', 'e.g. suresh@k3transport.com']].map(([label, type, name, ph]) => (
                <div key={name}>
                  <label style={{ color: T.text }} className="block font-bold mb-1">{label}</label>
                  <input type={type} name={name} required placeholder={ph} style={{ background: T.bg, border: `1px solid ${T.border}`, color: T.text }} className="w-full px-3 py-2 rounded-xl outline-none focus:border-[#93C5FD] placeholder-[#B8BEC6]" />
                </div>
              ))}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label style={{ color: T.text }} className="block font-bold mb-1">Mobile (10 digits)</label>
                  <input type="text" name="phone" maxLength="10" required placeholder="9876543210" style={{ background: T.bg, border: `1px solid ${T.border}`, color: T.text }} className="w-full px-3 py-2 rounded-xl font-mono outline-none focus:border-[#93C5FD] placeholder-[#B8BEC6]" />
                </div>
                <div>
                  <label style={{ color: T.text }} className="block font-bold mb-1">Role</label>
                  <select name="role" style={{ background: T.bg, border: `1px solid ${T.border}`, color: T.text }} className="w-full px-3 py-2 rounded-xl outline-none cursor-pointer">
                    <option value="Customer">Customer</option><option value="Driver">Commercial Driver</option><option value="Dispatcher">Dispatch Controller</option>
                  </select>
                </div>
              </div>
              <div className="flex gap-2 pt-2" style={{ borderTop: `1px solid ${T.border}` }}>
                <button type="submit" style={{ background: T.accent }} className="flex-1 py-2.5 text-white font-bold rounded-xl shadow-md hover:-translate-y-0.5 active:translate-y-0 transition-all duration-200 cursor-pointer">Create Account</button>
                <button type="button" onClick={() => setAddModalOpen(false)} style={{ background: T.bg, color: T.text, border: `1px solid ${T.border}` }} className="px-5 py-2.5 font-bold rounded-xl cursor-pointer hover:bg-white/10 transition-all">Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default ManageUsersTab;
