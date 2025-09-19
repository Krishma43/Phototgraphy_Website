document.addEventListener('DOMContentLoaded', () => {
  const loginForm = document.getElementById('loginForm');
  const errorDiv = document.getElementById('error');

  loginForm.addEventListener('submit', function (e) {
    e.preventDefault();

    const username = document.getElementById('username').value.trim();
    const email = document.getElementById('email').value.trim();
    const password = document.getElementById('password').value;

    if (!username || !email || !password) {
      errorDiv.textContent = 'Please fill in all fields.';
      return;
    }
    fetch('http://localhost:3000/admin/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, email, password }) 
    })
    .then(res => res.json())
    .then(data => {
      if (data.success) {
        localStorage.setItem('adminEmail', email);
        window.location.href = '/html/admin-dashboard.html';

      } else {
        errorDiv.textContent = data.message || 'Wrong username or password!';
      }
    })
    .catch(() => {
      errorDiv.textContent = 'Server error. Please try again later.';
    });
  });
});
