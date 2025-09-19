document.addEventListener('DOMContentLoaded', () => {
  const tbody = document.querySelector('#inquiriesTable tbody');
  fetch('http://localhost:3000/admin/inquiries')
    .then(res => res.json())
    .then(data => {
      tbody.innerHTML = ''; // clear previous
      data.forEach(inquiry => {
        const row = document.createElement('tr');
        row.innerHTML = `
          <td>${inquiry.first_name || ''}</td>
          <td>${inquiry.last_name || ''}</td>
          <td>${inquiry.email || ''}</td>
          <td>${inquiry.message || ''}</td>
          <td>${inquiry.created_at ? new Date(inquiry.created_at).toLocaleString() : ''}</td>
        `;
        tbody.appendChild(row);
      });
    })
    .catch(err => {
      console.error('Error loading inquiries:', err);
      tbody.innerHTML = `<tr><td colspan="4" style="color:red;">Failed to load inquiries.</td></tr>`;
    });
  const adminEmail = localStorage.getItem('adminEmail');
  if (!adminEmail) window.location.href = '/admin-login.html';
  else document.getElementById('adminTopEmail').textContent = adminEmail;
  document.getElementById('logoutBtn').addEventListener('click', () => {
    localStorage.removeItem('adminEmail');
    window.location.href = '/admin-login.html';
  });
});
