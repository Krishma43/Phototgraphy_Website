window.addEventListener('DOMContentLoaded', () => {
  loadPortfolioEntries();
});

document.getElementById("addPortfolioForm").addEventListener("submit", function (e) {
  e.preventDefault();
  const title = document.getElementById("title").value;
  const description = document.getElementById("description").value;
  const imageFile = document.getElementById("image").files[0];

  if (!imageFile) {
    document.getElementById("portfolioMessage").textContent = "Please select an image.";
    return;
  }

  const reader = new FileReader();
  reader.onloadend = function () {
    const image_base64 = reader.result; 

    fetch("http://localhost:3000/api/portfolio", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title, description, image_base64 })
    })
    .then(res => res.json())
    .then(data => {
      document.getElementById("portfolioMessage").textContent = "Portfolio item added!";
      document.getElementById("addPortfolioForm").reset();
      loadPortfolioEntries();
    })
    .catch(err => {
      console.error(err);
      document.getElementById("portfolioMessage").textContent = "Server error.";
    });
  };

  reader.readAsDataURL(imageFile); 
});

function loadPortfolioEntries() {
  fetch('http://localhost:3000/admin/portfolio')
    .then(res => res.json())
    .then(data => {
      const tbody = document.querySelector('#portfolioTable tbody');
      tbody.innerHTML = "";

      data.forEach(item => {
        const row = document.createElement("tr");
        row.innerHTML = `
          <td>${item.title}</td>
          <td>${item.description}</td>
          <td><img src="${item.image}" width="100"/></td>
          <td><button class="deleteBtn" data-id="${item.id}">Delete</button></td>
        `;
        tbody.appendChild(row);
      });
    })
    .catch(err => {
      console.error("Failed to load portfolio entries:", err);
    });
}

document.querySelector('#portfolioTable tbody').addEventListener('click', (e) => {
  if (e.target.classList.contains('deleteBtn')) {
    const id = e.target.getAttribute('data-id');
    if (confirm('Are you sure you want to delete this portfolio item?')) {
      fetch(`http://localhost:3000/api/portfolio/${id}`, { method: 'DELETE' })
        .then(res => res.json())
        .then(data => {
          alert(data.message);
          loadPortfolioEntries(); 
        })
        .catch(() => alert('Failed to delete portfolio item'));
    }
  }
});
const adminEmail = localStorage.getItem('adminEmail');
if (!adminEmail) {
  window.location.href = '/admin-login.html';
} else {
  document.getElementById('adminTopEmail').textContent = adminEmail;
}
document.getElementById('logoutBtn').addEventListener('click', () => {
  localStorage.removeItem('adminEmail'); 
  window.location.href = '/admin-login.html'; 
});

