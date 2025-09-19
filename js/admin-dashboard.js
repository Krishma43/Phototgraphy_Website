document.addEventListener('DOMContentLoaded', () => {
  const adminEmail = localStorage.getItem('adminEmail');

  if (!adminEmail) {
    window.location.href = '/html/admin-login.html';
  } else {
    const emailSpan = document.getElementById('adminTopEmail');
    if (emailSpan) emailSpan.textContent = adminEmail;
  }

  const logoutBtn = document.getElementById('logoutBtn');
  if (logoutBtn) {
    logoutBtn.addEventListener('click', () => {
      localStorage.removeItem('adminEmail');
      window.location.href = '/html/admin-login.html';
    });
  }
});


