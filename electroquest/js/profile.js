/**
 * ElectroQuest — Account Settings Controller
 */

import { requireAuth, logoutUser, updateStudentAuthProfile, sendPasswordReset } from './auth.js';
import { getUserProfile, updateUserProfile } from './database.js';
import { clearAllLocalData } from './autosave.js';
import { clearRuntimeFirebaseConfig } from './firebase-config.js';
import { renderSidebar, hidePageLoader, escapeHtml, getInitials, showToast } from './app.js';

async function initProfile() {
  const user = await requireAuth();
  if (!user) return;

  renderSidebar('profile', user, logoutUser);
  document.getElementById('logoutTopBtn').addEventListener('click', logoutUser);

  const profile = (await getUserProfile(user.uid).catch(() => null)) || {};

  const renderHeader = (displayName, photoURL, dept) => {
    document.getElementById('profileDisplayName').textContent = displayName;
    document.getElementById('profileEmail').textContent = user.email || '';
    document.getElementById('profileDeptBadge').textContent = dept || 'ECE';
    document.getElementById('uidShort').textContent = user.uid.slice(0, 12) + '...';
    const provider = user.providerData?.[0]?.providerId || 'password';
    document.getElementById('authProviderText').textContent = provider === 'google.com' ? 'Google' : 'Email / Pass';

    const host = document.getElementById('profileAvatarHost');
    host.innerHTML = photoURL
      ? `<img class="avatar avatar-lg" src="${escapeHtml(photoURL)}" alt="Avatar" referrerpolicy="no-referrer" />`
      : `<div class="avatar avatar-lg">${escapeHtml(getInitials(displayName))}</div>`;
  };

  const name = profile.displayName || user.displayName || user.email?.split('@')[0] || 'Student';
  const photo = profile.photoURL || user.photoURL || '';
  renderHeader(name, photo, profile.department || 'ECE');

  document.getElementById('inpName').value = name;
  document.getElementById('inpDept').value = profile.department || 'ECE';
  document.getElementById('inpCollege').value = profile.college || '';
  document.getElementById('inpYear').value = profile.yearOfStudy || '';
  document.getElementById('inpPhoto').value = photo;

  document.getElementById('profileForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const btn = document.getElementById('saveProfileBtn');
    btn.disabled = true;
    btn.textContent = 'Saving...';
    const newName = document.getElementById('inpName').value.trim();
    const newDept = document.getElementById('inpDept').value;
    const newCollege = document.getElementById('inpCollege').value.trim();
    const newYear = document.getElementById('inpYear').value;
    const newPhoto = document.getElementById('inpPhoto').value.trim();

    try {
      await updateStudentAuthProfile({ displayName: newName, photoURL: newPhoto });
      await updateUserProfile(user.uid, {
        displayName: newName,
        department: newDept,
        college: newCollege,
        yearOfStudy: newYear,
        photoURL: newPhoto
      });
      renderHeader(newName, newPhoto, newDept);
      renderSidebar('profile', { ...user, displayName: newName, photoURL: newPhoto }, logoutUser);
      showToast('Profile updated successfully!', 'success');
    } catch (err) {
      showToast(err.message || 'Could not update profile.', 'error');
    } finally {
      btn.disabled = false;
      btn.textContent = 'Save Profile Changes';
    }
  });

  document.getElementById('resetPassBtn').addEventListener('click', async () => {
    if (!user.email) return;
    try {
      await sendPasswordReset(user.email);
      showToast(`Password reset email sent to ${user.email}`, 'success');
    } catch (err) {
      showToast(err.message, 'error');
    }
  });

  document.getElementById('clearLocalCacheBtn').addEventListener('click', async () => {
    if (!confirm('Clear local IndexedDB drafts and cache? Your cloud Firestore projects remain safe.')) return;
    await clearAllLocalData();
    showToast('Local IndexedDB cache cleared.', 'info');
  });

  document.getElementById('resetFbConfigBtn').addEventListener('click', () => {
    if (!confirm('Reset saved Firebase configuration and return to login page?')) return;
    clearRuntimeFirebaseConfig();
    window.location.href = 'login.html';
  });

  hidePageLoader();
}

initProfile();
