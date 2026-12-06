import { useEffect, useState } from 'react';
import { Trash2 } from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import ConfirmModal from '../components/ConfirmModal';

export default function ProfilePage() {
  const { user, refreshUser } = useAuth();
  const { showToast } = useToast();

  const [profile, setProfile] = useState({ name: user?.name || '', phone: user?.phone || '' });
  const [passwords, setPasswords] = useState({ currentPassword: '', newPassword: '' });
  const [addresses, setAddresses] = useState([]);
  const [newAddress, setNewAddress] = useState({
    label: 'Home',
    fullName: user?.name || '',
    phone: user?.phone || '',
    street: '',
    city: '',
    state: '',
    postalCode: '',
    country: 'India',
  });
  const [deleteId, setDeleteId] = useState(null);

  const loadAddresses = async () => {
    try {
      const { data } = await api.get('/addresses');
      setAddresses(data.addresses || []);
    } catch {
      // ignore
    }
  };

  useEffect(() => {
    loadAddresses();
  }, []);

  const handleProfileSave = async (e) => {
    e.preventDefault();
    try {
      await api.put('/auth/profile', profile);
      await refreshUser();
      showToast('Profile updated');
    } catch (err) {
      showToast(err.response?.data?.message || 'Update failed', 'error');
    }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    try {
      await api.put('/auth/change-password', passwords);
      setPasswords({ currentPassword: '', newPassword: '' });
      showToast('Password changed successfully');
    } catch (err) {
      showToast(err.response?.data?.message || 'Password change failed', 'error');
    }
  };

  const handleAddAddress = async (e) => {
    e.preventDefault();
    try {
      await api.post('/addresses', newAddress);
      setNewAddress({
        label: 'Home',
        fullName: user?.name || '',
        phone: user?.phone || '',
        street: '',
        city: '',
        state: '',
        postalCode: '',
        country: 'India',
      });
      await loadAddresses();
      showToast('Address added');
    } catch (err) {
      showToast(err.response?.data?.message || 'Could not add address', 'error');
    }
  };

  const handleDeleteAddress = async () => {
    try {
      await api.delete(`/addresses/${deleteId}`);
      setAddresses((prev) => prev.filter((a) => a._id !== deleteId));
      showToast('Address deleted');
    } catch (err) {
      showToast(err.response?.data?.message || 'Delete failed', 'error');
    } finally {
      setDeleteId(null);
    }
  };

  return (
    <div className="space-y-8">
      <h1 className="text-2xl font-bold text-slate-900">Account & Saved Addresses</h1>

      <div className="grid gap-6 lg:grid-cols-2">
        <form onSubmit={handleProfileSave} className="card space-y-4 p-6">
          <h2 className="text-lg font-bold text-slate-900">Profile Details</h2>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-600">Email</label>
            <input disabled value={user?.email || ''} className="input-field bg-slate-50 text-slate-500" />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-600">Full Name</label>
            <input required value={profile.name} onChange={(e) => setProfile({ ...profile, name: e.target.value })} className="input-field" />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-600">Phone</label>
            <input value={profile.phone} onChange={(e) => setProfile({ ...profile, phone: e.target.value })} className="input-field" />
          </div>
          <button type="submit" className="btn-primary">Save Profile</button>
        </form>

        <form onSubmit={handlePasswordChange} className="card space-y-4 p-6">
          <h2 className="text-lg font-bold text-slate-900">Change Password</h2>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-600">Current Password</label>
            <input type="password" required value={passwords.currentPassword} onChange={(e) => setPasswords({ ...passwords, currentPassword: e.target.value })} className="input-field" />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-600">New Password</label>
            <input type="password" required minLength={6} value={passwords.newPassword} onChange={(e) => setPasswords({ ...passwords, newPassword: e.target.value })} className="input-field" />
          </div>
          <button type="submit" className="btn-secondary">Update Password</button>
        </form>
      </div>

      <div className="card p-6">
        <h2 className="text-lg font-bold text-slate-900">Saved Addresses</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {addresses.map((addr) => (
            <div key={addr._id} className="rounded-xl border border-slate-200 p-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase text-brand-600">{addr.label}</span>
                <button type="button" onClick={() => setDeleteId(addr._id)} className="text-slate-400 hover:text-red-600">
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
              <p className="mt-1 text-sm font-semibold text-slate-900">{addr.fullName}</p>
              <p className="mt-1 text-xs text-slate-600">
                {addr.street}, {addr.city}, {addr.state} - {addr.postalCode}
              </p>
              <p className="mt-1 text-xs text-slate-500">{addr.phone}</p>
            </div>
          ))}
        </div>

        <form onSubmit={handleAddAddress} className="mt-6 grid gap-3 border-t border-slate-200 pt-6 sm:grid-cols-3">
          <input required placeholder="Label (Home/Office)" value={newAddress.label} onChange={(e) => setNewAddress({ ...newAddress, label: e.target.value })} className="input-field" />
          <input required placeholder="Full Name" value={newAddress.fullName} onChange={(e) => setNewAddress({ ...newAddress, fullName: e.target.value })} className="input-field" />
          <input required placeholder="Phone" value={newAddress.phone} onChange={(e) => setNewAddress({ ...newAddress, phone: e.target.value })} className="input-field" />
          <input required placeholder="Street Address" value={newAddress.street} onChange={(e) => setNewAddress({ ...newAddress, street: e.target.value })} className="input-field sm:col-span-2" />
          <input required placeholder="Postal Code" value={newAddress.postalCode} onChange={(e) => setNewAddress({ ...newAddress, postalCode: e.target.value })} className="input-field" />
          <input required placeholder="City" value={newAddress.city} onChange={(e) => setNewAddress({ ...newAddress, city: e.target.value })} className="input-field" />
          <input required placeholder="State" value={newAddress.state} onChange={(e) => setNewAddress({ ...newAddress, state: e.target.value })} className="input-field" />
          <button type="submit" className="btn-primary">Add Address</button>
        </form>
      </div>

      <ConfirmModal
        open={Boolean(deleteId)}
        title="Delete saved address?"
        message="This will permanently remove this delivery address from your account."
        confirmLabel="Delete"
        onConfirm={handleDeleteAddress}
        onCancel={() => setDeleteId(null)}
      />
    </div>
  );
}
