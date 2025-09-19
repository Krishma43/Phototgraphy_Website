const form = document.getElementById('contactForm');

form.addEventListener('submit', function (e) {
  e.preventDefault();

  const first_name = document.getElementById('first').value;
  const last_name = document.getElementById('last').value;
  const email = document.getElementById('email').value;
  const message = document.getElementById('message').value;

  fetch('http://localhost:3000/api/contact', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({ first_name, last_name, email, message })
  })
    .then(res => {
      if (res.ok) {
        alert('Message sent!');
        form.reset();
      } else {
        alert('Failed to send message.');
      }
    })
    .catch(() => {
      alert('Server error. Try again later.');
    });
});
