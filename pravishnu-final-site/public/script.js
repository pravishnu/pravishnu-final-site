// Navigation toggle
const navToggle = document.getElementById('navToggle');
const nav = document.getElementById('nav');
if (navToggle && nav) {
  navToggle.addEventListener('click', () => nav.classList.toggle('open'));
  nav.querySelectorAll('a').forEach(a => a.addEventListener('click', ()=> nav.classList.remove('open')));
}

// Form handling
const form = document.getElementById('contactForm');
const note = document.getElementById('formNote');
if (form) {
  form.addEventListener('submit', async (e)=> {
    e.preventDefault();
    note.textContent = 'Sending...';
    const payload = {
      name: document.getElementById('name').value.trim(),
      email: document.getElementById('email').value.trim(),
      topic: document.getElementById('topic').value,
      message: document.getElementById('message').value.trim(),
      timestamp: new Date().toISOString()
    };
    try {
      const resp = await fetch('/api/submit', { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify(payload) });
      const data = await resp.json();
      if (!resp.ok) throw new Error(data.message || 'Error');
      note.textContent = data.message || 'Submission received — thank you!';
      form.reset();
    } catch(err) {
      console.error(err);
      note.textContent = 'Error sending submission. Ensure backend is running and env is configured.';
    }
  });
}
