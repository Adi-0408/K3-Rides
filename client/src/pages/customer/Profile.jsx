import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../services/api';
import {
  UserCircle2,
  Mail,
  Phone,
  MapPin,
  Lock,
  Save,
  CheckCircle2,
  AlertCircle,
  ShieldCheck,
  Camera,
  Trash2,
  Upload,
  Loader2,
  History,
  Truck,
  Navigation,
  ArrowRight,
  Clock,
  Calendar
} from 'lucide-react';

const isCustomPhoto = (avatar) => {
  return Boolean(avatar && !avatar.includes('images.unsplash.com'));
};

const Profile = () => {
  const { user, updateUser } = useAuth();
  const navigate = useNavigate();
  const fileInputRef = useRef(null);

  // Profile Form State
  const [profileData, setProfileData] = useState({
    name: user?.name || '',
    phone: user?.phone || '',
    avatar: isCustomPhoto(user?.avatar) ? user.avatar : '',
    street: user?.address?.street || '',
    city: user?.address?.city || '',
    state: user?.address?.state || '',
    pincode: user?.address?.pincode || '',
  });

  // Password State
  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmNewPassword: '',
  });

  // Booking History State
  const [bookings, setBookings] = useState([]);
  const [loadingBookings, setLoadingBookings] = useState(true);

  const [savingProfile, setSavingProfile] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);
  const [profileSuccess, setProfileSuccess] = useState('');
  const [profileError, setProfileError] = useState('');
  const [passwordSuccess, setPasswordSuccess] = useState('');
  const [passwordError, setPasswordError] = useState('');

  // Synchronize profile data with authenticated user details
  useEffect(() => {
    if (user) {
      setProfileData({
        name: user.name || '',
        phone: user.phone ? user.phone.replace(/\D/g, '') : '',
        avatar: isCustomPhoto(user.avatar) ? user.avatar : '',
        street: user.address?.street || '',
        city: user.address?.city || '',
        state: user.address?.state || '',
        pincode: user.address?.pincode || '',
      });
    }
  }, [user]);

  // Load latest profile details and booking history on mount and on update events
  const loadUserData = useCallback(async () => {
    try {
      const [meRes, bookingsRes] = await Promise.all([
        api.getMe().catch(() => null),
        api.getBookings().catch(() => null),
      ]);

      if (meRes?.success && meRes.user) {
        updateUser(meRes.user);
        setProfileData({
          name: meRes.user.name || '',
          phone: meRes.user.phone ? meRes.user.phone.replace(/\D/g, '') : '',
          avatar: isCustomPhoto(meRes.user.avatar) ? meRes.user.avatar : '',
          street: meRes.user.address?.street || '',
          city: meRes.user.address?.city || '',
          state: meRes.user.address?.state || '',
          pincode: meRes.user.address?.pincode || '',
        });
      }

      if (bookingsRes?.success && Array.isArray(bookingsRes.bookings)) {
        setBookings(bookingsRes.bookings);
      }
    } catch (err) {
      console.warn('Error loading account data:', err.message);
    } finally {
      setLoadingBookings(false);
    }
  }, [updateUser]);

  useEffect(() => {
    loadUserData();

    const handleUpdate = () => loadUserData();
    window.addEventListener('focus', handleUpdate);
    window.addEventListener('storage', handleUpdate);
    window.addEventListener('k3_data_updated', handleUpdate);

    return () => {
      window.removeEventListener('focus', handleUpdate);
      window.removeEventListener('storage', handleUpdate);
      window.removeEventListener('k3_data_updated', handleUpdate);
    };
  }, [loadUserData]);

  const handlePhotoUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setProfileError('Please select a valid image file (PNG, JPG, or WEBP).');
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setProfileError('Image size should be less than 5MB.');
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const maxDim = 400;
        let width = img.width;
        let height = img.height;

        if (width > height) {
          if (width > maxDim) {
            height = Math.round((height * maxDim) / width);
            width = maxDim;
          }
        } else {
          if (height > maxDim) {
            width = Math.round((width * maxDim) / height);
            height = maxDim;
          }
        }

        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, width, height);

        const dataUrl = canvas.toDataURL('image/jpeg', 0.88);
        setProfileData((prev) => ({ ...prev, avatar: dataUrl }));
        setProfileSuccess('Photo selected! Click "Save Profile Details" below to save changes permanently.');
        setProfileError('');
      };
      img.src = event.target.result;
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleRemovePhoto = () => {
    setProfileData((prev) => ({ ...prev, avatar: '' }));
    setProfileSuccess('Photo removed. Name initial avatar will be used once saved.');
    setProfileError('');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleProfileSubmit = async (e) => {
    e.preventDefault();
    setProfileSuccess('');
    setProfileError('');

    const cleanPhone = profileData.phone ? profileData.phone.replace(/\D/g, '') : '';
    if (!/^\d{10}$/.test(cleanPhone)) {
      return setProfileError('Mobile contact number must be exactly 10 digits.');
    }

    setSavingProfile(true);

    try {
      const res = await api.updateProfile({
        name: profileData.name,
        phone: cleanPhone,
        avatar: profileData.avatar,
        address: {
          street: profileData.street,
          city: profileData.city,
          state: profileData.state,
          pincode: profileData.pincode,
        },
      });

      if (res.success && res.user) {
        updateUser(res.user);
        setProfileSuccess('Profile details saved successfully.');
        localStorage.setItem('k3_last_data_update', Date.now().toString());
        window.dispatchEvent(new CustomEvent('k3_data_updated'));
      } else {
        setProfileError(res.message || 'Error updating profile');
      }
    } catch (err) {
      setProfileError(err.message || 'Failed to update profile');
    } finally {
      setSavingProfile(false);
    }
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    setPasswordSuccess('');
    setPasswordError('');

    if (passwordData.newPassword !== passwordData.confirmNewPassword) {
      return setPasswordError('New passwords do not match');
    }

    if (passwordData.newPassword.length < 6) {
      return setPasswordError('New password must be at least 6 characters long');
    }

    setSavingPassword(true);
    try {
      const res = await api.changePassword({
        currentPassword: passwordData.currentPassword,
        newPassword: passwordData.newPassword,
      });

      if (res.success) {
        setPasswordSuccess('Password changed successfully.');
        setPasswordData({ currentPassword: '', newPassword: '', confirmNewPassword: '' });
      } else {
        setPasswordError(res.message || 'Error updating password');
      }
    } catch (err) {
      setPasswordError(err.message || 'Failed to update password');
    } finally {
      setSavingPassword(false);
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'Delivered Successfully':
        return 'bg-emerald-100 text-emerald-800 border-emerald-200';
      case 'In Transit':
      case 'Goods Picked Up':
      case 'Reached Destination':
        return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'Cancelled':
        return 'bg-red-100 text-red-800 border-red-200';
      default:
        return 'bg-[#D60000] text-[#D60000] border-[#D60000]';
    }
  };

  return (
    <div className="space-y-8 pb-10 max-w-4xl mx-auto">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-darkNavy font-['Outfit']">
          My Account & Profile
        </h1>
        <p className="text-xs text-slate-500 mt-1">
          Review your saved customer information, shipping addresses, and personal booking history.
        </p>
      </div>

      {/* Profile Details Form */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-softBlue shadow-soft space-y-6">
        <div className="flex items-center gap-3 pb-4 border-b border-softBlue/60">
          <div className="w-10 h-10 rounded-xl bg-lightOrange text-secondary flex items-center justify-center">
            <UserCircle2 className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-base font-bold text-darkNavy font-['Outfit']">Customer Information</h3>
            <p className="text-xs text-slate-500">Saved details auto-fill during transport bookings</p>
          </div>
        </div>

        {profileSuccess && (
          <div className="p-3.5 bg-emerald-50 text-emerald-800 text-xs rounded-xl flex items-center gap-2 border border-emerald-200 animate-in fade-in">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>{profileSuccess}</span>
          </div>
        )}

        {profileError && (
          <div className="p-3.5 bg-red-50 text-red-700 text-xs rounded-xl flex items-center gap-2 border border-red-200 animate-in fade-in">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{profileError}</span>
          </div>
        )}

        <form onSubmit={handleProfileSubmit} className="space-y-6">
          {/* Avatar / Profile Picture Upload */}
          <div>
            <label className="block text-xs font-bold text-darkNavy mb-2">Profile Picture</label>
            <div className="flex flex-col sm:flex-row sm:items-center gap-4">
              {/* Profile Avatar: Uploaded Photo OR First Letter Initial */}
              <div className="relative shrink-0">
                {profileData.avatar ? (
                  <img
                    src={profileData.avatar}
                    alt="Profile Avatar"
                    className="w-20 h-20 rounded-2xl object-cover ring-4 ring-secondary/30 shadow-md"
                  />
                ) : (
                  <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-primary via-primary-light to-secondary text-white font-black text-3xl flex items-center justify-center ring-4 ring-secondary/30 shadow-md uppercase font-['Outfit'] select-none">
                    {(profileData.name || user?.name || 'U').trim().charAt(0).toUpperCase()}
                  </div>
                )}
              </div>

              {/* Upload Controls */}
              <div className="space-y-2">
                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={handlePhotoUpload}
                  accept="image/png, image/jpeg, image/jpg, image/webp"
                  className="hidden"
                />
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-secondary hover:bg-secondary-hover text-white text-xs font-bold shadow-sm hover:shadow-orange-glow transition-all"
                  >
                    <Camera className="w-4 h-4" />
                    <span>{profileData.avatar ? 'Change Photo' : 'Upload Photo'}</span>
                  </button>

                  {profileData.avatar && (
                    <button
                      type="button"
                      onClick={handleRemovePhoto}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl border border-slate-200 text-slate-600 hover:text-red-600 hover:bg-red-50 hover:border-red-200 text-xs font-semibold transition-all"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Remove Photo</span>
                    </button>
                  )}
                </div>
                <p className="text-[11px] text-slate-500">
                  Upload your own photo (PNG, JPG, or WEBP). If no photo is uploaded, the first letter of your name is automatically displayed.
                </p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-darkNavy mb-1">Full Name</label>
              <input
                type="text"
                value={profileData.name}
                onChange={(e) => setProfileData({ ...profileData, name: e.target.value })}
                required
                className="w-full text-xs font-medium px-3.5 py-2.5 rounded-xl border border-softBlue bg-lightBlue/20 focus:outline-none focus:ring-2 focus:ring-secondary/40"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-darkNavy mb-1">Registered Email (Cannot be changed)</label>
              <input
                type="email"
                value={user?.email || ''}
                disabled
                className="w-full text-xs font-medium px-3.5 py-2.5 rounded-xl border border-softBlue bg-lightBlue/10 text-slate-400 cursor-not-allowed"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-darkNavy mb-1">Mobile Contact Number</label>
              <input
                type="tel"
                inputMode="numeric"
                pattern="[0-9]{10}"
                maxLength={10}
                value={profileData.phone}
                onChange={(e) => {
                  const digits = e.target.value.replace(/\D/g, '').slice(0, 10);
                  setProfileData({ ...profileData, phone: digits });
                }}
                placeholder="10-digit mobile number"
                required
                className="w-full text-xs font-medium px-3.5 py-2.5 rounded-xl border border-softBlue bg-lightBlue/20 focus:outline-none focus:ring-2 focus:ring-secondary/40"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-darkNavy mb-1">Street Address</label>
              <input
                type="text"
                value={profileData.street}
                onChange={(e) => setProfileData({ ...profileData, street: e.target.value })}
                placeholder="Warehouse or office address"
                className="w-full text-xs font-medium px-3.5 py-2.5 rounded-xl border border-softBlue bg-lightBlue/20 focus:outline-none focus:ring-2 focus:ring-secondary/40"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-bold text-darkNavy mb-1">City</label>
              <input
                type="text"
                value={profileData.city}
                onChange={(e) => setProfileData({ ...profileData, city: e.target.value })}
                placeholder="Mumbai"
                className="w-full text-xs font-medium px-3.5 py-2.5 rounded-xl border border-softBlue bg-lightBlue/20 focus:outline-none focus:ring-2 focus:ring-secondary/40"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-darkNavy mb-1">State</label>
              <input
                type="text"
                value={profileData.state}
                onChange={(e) => setProfileData({ ...profileData, state: e.target.value })}
                placeholder="Maharashtra"
                className="w-full text-xs font-medium px-3.5 py-2.5 rounded-xl border border-softBlue bg-lightBlue/20 focus:outline-none focus:ring-2 focus:ring-secondary/40"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-darkNavy mb-1">Pincode</label>
              <input
                type="text"
                value={profileData.pincode}
                onChange={(e) => setProfileData({ ...profileData, pincode: e.target.value })}
                placeholder="400069"
                className="w-full text-xs font-medium px-3.5 py-2.5 rounded-xl border border-softBlue bg-lightBlue/20 focus:outline-none focus:ring-2 focus:ring-secondary/40"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={savingProfile}
            className="flex items-center gap-2 bg-secondary hover:bg-secondary-hover text-white text-xs font-bold px-6 py-3 rounded-xl shadow transition-all disabled:opacity-50 cursor-pointer"
          >
            {savingProfile ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Saving Details...</span>
              </>
            ) : (
              <>
                <Save className="w-4 h-4" />
                <span>Save Profile Changes</span>
              </>
            )}
          </button>
        </form>
      </div>

      {/* Booking History Section */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-softBlue shadow-soft space-y-6">
        <div className="flex items-center justify-between pb-4 border-b border-softBlue/60">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-lightOrange text-secondary flex items-center justify-center">
              <History className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-darkNavy font-['Outfit']">My Booking History</h3>
              <p className="text-xs text-slate-500">All transport consignments registered under your account</p>
            </div>
          </div>
          <Link
            to="/my-bookings"
            className="text-xs font-bold text-secondary hover:underline flex items-center gap-1"
          >
            <span>View All</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {loadingBookings ? (
          <div className="py-8 text-center text-slate-400 text-xs flex items-center justify-center gap-2">
            <Loader2 className="w-4 h-4 animate-spin text-secondary" />
            <span>Loading your booking history...</span>
          </div>
        ) : bookings.length === 0 ? (
          <div className="p-8 text-center space-y-3 bg-lightBlue/40 rounded-2xl border border-softBlue">
            <Truck className="w-10 h-10 text-slate-300 mx-auto" />
            <p className="text-xs font-medium text-slate-500">No transport bookings registered under this account yet.</p>
            <Link
              to="/#for-customers"
              className="inline-flex items-center gap-2 bg-secondary text-white text-xs font-bold px-5 py-2.5 rounded-xl hover:bg-secondary-hover shadow-sm transition-all"
            >
              <Truck className="w-3.5 h-3.5" />
              <span>Find Verified Trucks</span>
            </Link>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-lightBlue text-darkNavy uppercase text-[10px] font-bold tracking-wider border-b border-softBlue/60">
                <tr>
                  <th className="py-3 px-4">Booking ID</th>
                  <th className="py-3 px-4">Truck Assigned</th>
                  <th className="py-3 px-4">Highway Route</th>
                  <th className="py-3 px-4">Date</th>
                  <th className="py-3 px-4">Fare</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-center">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-softBlue/60 font-medium">
                {bookings.map((b) => (
                  <tr key={b._id} className="hover:bg-lightBlue/30 transition-colors">
                    <td className="py-3 px-4 font-mono font-bold text-primary">
                      {b.bookingId}
                    </td>
                    <td className="py-3 px-4">
                      <span className="block font-semibold text-darkNavy">{b.truckName || b.truckType}</span>
                      <span className="text-[10px] text-slate-400">{b.truckType}</span>
                    </td>
                    <td className="py-3 px-4 font-semibold text-darkNavy">
                      {b.pickupLocation} → {b.deliveryLocation}
                    </td>
                    <td className="py-3 px-4 text-slate-500">
                      {new Date(b.createdAt || b.pickupDate).toLocaleDateString([], {
                        day: '2-digit',
                        month: 'short',
                        year: 'numeric'
                      })}
                    </td>
                    <td className="py-3 px-4 font-bold text-darkNavy">
                      ₹{(b.totalPrice || 0).toLocaleString('en-IN')}
                    </td>
                    <td className="py-3 px-4">
                      <span
                        className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full border ${getStatusBadge(
                          b.bookingStatus
                        )}`}
                      >
                        {b.bookingStatus}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-center">
                      <button
                        onClick={() => navigate(`/track?id=${b.bookingId}`)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-lightOrange text-secondary hover:bg-lightOrange/80 text-[11px] font-bold transition-colors cursor-pointer"
                        title="Track Vehicle"
                      >
                        <Navigation className="w-3 h-3" />
                        <span>Track</span>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Change Password Form */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-softBlue shadow-soft space-y-6">
        <div className="flex items-center gap-3 pb-4 border-b border-softBlue/60">
          <div className="w-10 h-10 rounded-xl bg-lightOrange text-secondary flex items-center justify-center">
            <Lock className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-bold text-darkNavy font-['Outfit']">Change Account Password</h3>
            <p className="text-xs text-slate-500">Protect your shipping transactions with a secure password</p>
          </div>
        </div>

        {passwordSuccess && (
          <div className="p-3.5 bg-emerald-50 text-emerald-800 text-xs rounded-xl flex items-center gap-2 border border-emerald-200 animate-in fade-in">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>{passwordSuccess}</span>
          </div>
        )}

        {passwordError && (
          <div className="p-3.5 bg-red-50 text-red-700 text-xs rounded-xl flex items-center gap-2 border border-red-200 animate-in fade-in">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{passwordError}</span>
          </div>
        )}

        <form onSubmit={handlePasswordSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-bold text-darkNavy mb-1">Current Password</label>
              <input
                type="password"
                value={passwordData.currentPassword}
                onChange={(e) => setPasswordData({ ...passwordData, currentPassword: e.target.value })}
                required
                className="w-full text-xs font-medium px-3.5 py-2.5 rounded-xl border border-softBlue bg-lightBlue/20 focus:outline-none focus:ring-2 focus:ring-secondary/40"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-darkNavy mb-1">New Password</label>
              <input
                type="password"
                value={passwordData.newPassword}
                onChange={(e) => setPasswordData({ ...passwordData, newPassword: e.target.value })}
                required
                className="w-full text-xs font-medium px-3.5 py-2.5 rounded-xl border border-softBlue bg-lightBlue/20 focus:outline-none focus:ring-2 focus:ring-secondary/40"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-darkNavy mb-1">Confirm New Password</label>
              <input
                type="password"
                value={passwordData.confirmNewPassword}
                onChange={(e) => setPasswordData({ ...passwordData, confirmNewPassword: e.target.value })}
                required
                className="w-full text-xs font-medium px-3.5 py-2.5 rounded-xl border border-softBlue bg-lightBlue/20 focus:outline-none focus:ring-2 focus:ring-secondary/40"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={savingPassword}
            className="flex items-center gap-2 bg-[#D60000] hover:bg-[#B80000] active:bg-[#990000] text-white text-xs font-bold px-6 py-3 rounded-xl shadow transition-all disabled:opacity-50 cursor-pointer"
          >
            {savingPassword ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Updating Password...</span>
              </>
            ) : (
              <>
                <Lock className="w-4 h-4 text-secondary" />
                <span>Update Password</span>
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
};

export default Profile;
