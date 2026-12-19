import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  updatePassword,
  EmailAuthProvider,
  reauthenticateWithCredential,
} from 'firebase/auth';
import {
  collection,
  doc,
  getDoc,
  getDocs,
  setDoc,
  updateDoc,
  query,
  where,
} from 'firebase/firestore';
import { auth, db } from '../../config/firebase';
import { COLS } from './constants';
import {
  waitForAuthReady,
  normalizeValue,
  normalizeDoc,
  formatUserResponse,
  mapFirebaseAuthError,
  getAuthenticatedUserRecord,
  setCachedUserRecord,
  clearUserRecordCache,
  createNotificationDoc,
  seedDemoAccountData,
} from './helpers';

export const authService = {
  register: async (payload) => {
    const { name, email, phone, password, confirmPassword } = payload || {};
    if (!name || !email || !phone || !password) {
      throw new Error('Please provide all required fields');
    }
    const cleanPhone = String(phone).replace(/\D/g, '');
    if (!/^\d{10}$/.test(cleanPhone)) {
      throw new Error('Phone number must be exactly 10 digits');
    }
    if (password !== confirmPassword) {
      throw new Error('Passwords do not match');
    }
    if (password.length < 6) {
      throw new Error('Password must be at least 6 characters');
    }

    const emailNorm = email.toLowerCase().trim();

    try {
      const cred = await createUserWithEmailAndPassword(auth, emailNorm, password);
      const uid = cred.user.uid;
      const token = await cred.user.getIdToken();

      const phoneSnap = await getDocs(query(collection(db, COLS.USERS), where('phone', '==', cleanPhone)));
      if (!phoneSnap.empty) {
        await cred.user.delete().catch(() => {});
        throw new Error('An account with this mobile number already exists');
      }

      const userDoc = {
        uid,
        name: name.trim(),
        email: emailNorm,
        phone: cleanPhone,
        role: 'Customer',
        roles: ['customer'],
        driverId: '',
        address: { street: '', city: '', state: '', pincode: '' },
        avatar: '',
        status: 'Active',
        createdAt: new Date().toISOString(),
      };

      await setDoc(doc(db, COLS.USERS, uid), userDoc, { merge: true });
      clearUserRecordCache();
      await createNotificationDoc({
        userId: uid,
        title: 'Welcome to K3 Transport!',
        message: 'Your customer account has been created successfully. Book your first truck anytime.',
        type: 'general',
      });

      await signOut(auth);

      return {
        success: true,
        token,
        user: formatUserResponse(uid, userDoc),
      };
    } catch (err) {
      throw new Error(mapFirebaseAuthError(err));
    }
  },

  registerDriver: async (payload) => {
    const {
      fullName,
      name,
      mobileNumber,
      phone,
      email,
      address,
      truckType,
      totalCapacity,
      rcNumber,
      rcFileName,
      password,
    } = payload || {};

    const driverName = (fullName || name || '').trim();
    const cleanPhone = String(mobileNumber || phone || '').replace(/\D/g, '');
    if (!driverName) throw new Error('Driver full name is required.');
    if (!cleanPhone || cleanPhone.length !== 10) {
      throw new Error('Please provide a valid 10-digit mobile number.');
    }
    if (!truckType) throw new Error('Truck type is required.');
    if (!totalCapacity) throw new Error('Total truck capacity is required.');
    if (!rcNumber) throw new Error('Vehicle RC number is required.');

    const emailNorm = email && email.trim() ? email.toLowerCase().trim() : `${cleanPhone}@k3driver.in`;
    const cleanRc = rcNumber.toUpperCase().trim();
    const defaultPass = password || cleanPhone;

    try {
      const cred = await createUserWithEmailAndPassword(auth, emailNorm, defaultPass);
      const uid = cred.user.uid;
      const token = await cred.user.getIdToken();

      const [phoneSnap, rcSnap, driversSnap] = await Promise.all([
        getDocs(query(collection(db, COLS.USERS), where('phone', '==', cleanPhone))),
        getDocs(query(collection(db, COLS.USERS), where('rcNumber', '==', cleanRc))),
        getDocs(query(collection(db, COLS.USERS), where('role', '==', 'Driver'))),
      ]);

      if (!phoneSnap.empty) {
        await cred.user.delete().catch(() => {});
        throw new Error('A driver with this mobile number is already registered. Please log in directly.');
      }
      if (!rcSnap.empty) {
        await cred.user.delete().catch(() => {});
        throw new Error(`Truck with RC Number ${cleanRc} is already registered in the platform.`);
      }

      const driverId = `DRV${String(driversSnap.size + 124).padStart(5, '0')}`;

      const driverDoc = {
        uid,
        name: driverName,
        email: emailNorm,
        phone: cleanPhone,
        role: 'Driver',
        roles: ['driver'],
        driverId,
        truckType,
        totalCapacity,
        rcNumber: cleanRc,
        truckNumber: cleanRc,
        rcDocument: rcFileName || 'rc_document.pdf',
        address: {
          street: typeof address === 'string' ? address.trim() : address?.street || 'Market Yard MIDC',
          city: 'Sangli',
          state: 'Maharashtra',
          pincode: '',
        },
        avatar: '/images/driver-avatar.png',
        isVerified: true,
        status: 'Active',
        createdAt: new Date().toISOString(),
      };

      await setDoc(doc(db, COLS.USERS, uid), driverDoc, { merge: true });
      setCachedUserRecord(uid, driverDoc);
      await createNotificationDoc({
        userId: uid,
        title: 'Welcome to K3 Driver Fleet!',
        message: `Your driver profile (${driverId}) is verified and ready. Start posting truck trips to get direct bookings.`,
        type: 'truck',
      });

      return {
        success: true,
        message: 'Driver registration successful!',
        token,
        user: formatUserResponse(uid, driverDoc),
      };
    } catch (err) {
      throw new Error(mapFirebaseAuthError(err));
    }
  },

  login: async ({ identifier, password } = {}) => {
    if (!identifier || !password) {
      throw new Error('Please enter your email/mobile and password');
    }

    const cleanIdent = identifier.trim();
    const cleanPhone = cleanIdent.replace(/\D/g, '');
    let targetEmail = cleanIdent.includes('@') ? cleanIdent.toLowerCase() : '';
    let matchedUserDoc = null;

    if (!targetEmail && cleanIdent.toUpperCase().replace('-', '') === 'DRV00124') {
      targetEmail = 'rohit@k3driver.in';
    }

    if (!targetEmail && !cleanIdent.includes('@')) {
      try {
        if (cleanPhone.length === 10) {
          const snap = await getDocs(query(collection(db, COLS.USERS), where('phone', '==', cleanPhone)));
          if (!snap.empty) {
            matchedUserDoc = normalizeDoc(snap.docs[0]);
            targetEmail = matchedUserDoc.email;
          }
        }
      } catch {
        // Users collection requires authentication under Firestore Security Rules
      }
    }

    if (!targetEmail) {
      throw new Error('Please sign in with your registered email address (or DRV00124).');
    }

    try {
      const cred = await signInWithEmailAndPassword(auth, targetEmail, password);
      const uid = cred.user.uid;
      const token = await cred.user.getIdToken();

      const snap = await getDoc(doc(db, COLS.USERS, uid));
      let userData = snap.exists() ? normalizeValue(snap.data()) : null;

      if (!userData) {
        userData = {
          uid,
          name: cred.user.displayName || (targetEmail === 'demo@k3transport.com' ? 'Aakash Verma' : 'K3 User'),
          email: targetEmail,
          phone: targetEmail === 'demo@k3transport.com' ? '9876512345' : '',
          role: targetEmail === 'rohit@k3driver.in' ? 'Driver' : 'Customer',
          roles: [targetEmail === 'rohit@k3driver.in' ? 'driver' : 'customer'],
          driverId: targetEmail === 'rohit@k3driver.in' ? 'DRV00124' : '',
          address: { street: '', city: '', state: '', pincode: '' },
          avatar: '',
          status: 'Active',
          createdAt: new Date().toISOString(),
        };
        await setDoc(doc(db, COLS.USERS, uid), userData, { merge: true });
      }
      setCachedUserRecord(uid, userData);

      return {
        success: true,
        token,
        user: formatUserResponse(uid, userData),
      };
    } catch (err) {
      const isDemoCustomer = targetEmail === 'demo@k3transport.com' && password === 'password123';
      const isDemoDriver = targetEmail === 'rohit@k3driver.in' && password === 'password123';

      if (
        (isDemoCustomer || isDemoDriver) &&
        (err?.code === 'auth/user-not-found' || err?.code === 'auth/invalid-credential')
      ) {
        const cred = await createUserWithEmailAndPassword(auth, targetEmail, password);
        const uid = cred.user.uid;
        const token = await cred.user.getIdToken();

        const demoProfile = isDemoCustomer
          ? {
              uid,
              name: 'Aakash Verma',
              email: 'demo@k3transport.com',
              phone: '9876512345',
              role: 'Customer',
              roles: ['customer'],
              driverId: '',
              address: {
                street: 'Plot 42, Andheri East Industrial Area',
                city: 'Mumbai',
                state: 'Maharashtra',
                pincode: '400069',
              },
              avatar: '',
              status: 'Active',
              createdAt: new Date().toISOString(),
            }
          : {
              uid,
              name: 'Rohit Patil',
              email: 'rohit@k3driver.in',
              phone: '9876543210',
              role: 'Driver',
              roles: ['driver'],
              driverId: 'DRV00124',
              truckType: 'Mini Truck',
              truckNumber: 'MH 12 AB 1234',
              totalCapacity: '500 KG',
              rcNumber: 'MH-12-AB-1234',
              address: {
                street: 'Market Yard Logistics Hub',
                city: 'Sangli',
                state: 'Maharashtra',
                pincode: '416416',
              },
              avatar: '/images/driver-avatar.png',
              isVerified: true,
              status: 'Active',
              createdAt: new Date().toISOString(),
            };

        await setDoc(doc(db, COLS.USERS, uid), demoProfile, { merge: true });
        setCachedUserRecord(uid, demoProfile);
        if (isDemoCustomer) {
          await seedDemoAccountData(uid);
        }

        return {
          success: true,
          token,
          user: formatUserResponse(uid, demoProfile),
        };
      }

      throw new Error(mapFirebaseAuthError(err));
    }
  },

  getMe: async () => {
    const { uid, data } = await getAuthenticatedUserRecord();
    return {
      success: true,
      user: formatUserResponse(uid, data),
    };
  },

  updateProfile: async (payload = {}) => {
    const { uid, data } = await getAuthenticatedUserRecord();
    const { name, phone, address, avatar } = payload;

    const updates = {};
    if (name) updates.name = name.trim();
    if (phone) {
      const cleanPhone = String(phone).replace(/\D/g, '');
      if (!/^\d{10}$/.test(cleanPhone)) {
        throw new Error('Phone number must be exactly 10 digits');
      }
      updates.phone = cleanPhone;
    }
    if (address) {
      updates.address = {
        street: address.street ?? data.address?.street ?? '',
        city: address.city ?? data.address?.city ?? '',
        state: address.state ?? data.address?.state ?? '',
        pincode: address.pincode ?? data.address?.pincode ?? '',
      };
    }
    if (typeof avatar !== 'undefined') {
      updates.avatar = avatar;
    }

    await updateDoc(doc(db, COLS.USERS, uid), updates);
    const merged = { ...data, ...updates };
    setCachedUserRecord(uid, merged);
    return {
      success: true,
      message: 'Profile updated successfully',
      user: formatUserResponse(uid, merged),
    };
  },

  changePassword: async ({ currentPassword, newPassword } = {}) => {
    if (!currentPassword || !newPassword) {
      throw new Error('Please provide current and new password');
    }
    if (newPassword.length < 6) {
      throw new Error('New password must be at least 6 characters');
    }
    const fbUser = await waitForAuthReady();
    if (!fbUser || !fbUser.email) {
      throw new Error('Not authorized. Please log in again.');
    }
    try {
      const cred = EmailAuthProvider.credential(fbUser.email, currentPassword);
      await reauthenticateWithCredential(fbUser, cred);
      await updatePassword(fbUser, newPassword);
      return { success: true, message: 'Password changed successfully' };
    } catch (err) {
      if (err?.code === 'auth/wrong-password' || err?.code === 'auth/invalid-credential') {
        throw new Error('Current password does not match');
      }
      throw new Error(mapFirebaseAuthError(err));
    }
  },
};
