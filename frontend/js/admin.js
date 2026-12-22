document.addEventListener('DOMContentLoaded', () => {
  const loginForm = document.getElementById('adminLoginForm');
  const dashboardStatus = document.getElementById('dashboardStatus');
  const bookingTable = document.getElementById('bookingTableBody');
  const contactTable = document.getElementById('contactTableBody');
  const testimonialList = document.getElementById('testimonialList');
  const testimonialForm = document.getElementById('testimonialForm');
  const testimonialStatus = document.getElementById('testimonialStatus');
  const totalBookings = document.getElementById('totalBookings');
  const newEnquiries = document.getElementById('newEnquiries');
  const confirmedCount = document.getElementById('confirmedCount');
  const completedCount = document.getElementById('completedCount');
  const logoutButton = document.getElementById('logoutButton');
  const adminTokenKey = 'vertex_admin_token';

  const authHeaders = () => {
    const token = localStorage.getItem(adminTokenKey);
    return token ? { Authorization: `Bearer ${token}` } : {};
  };

  function escapeHtml(value) {
    return String(value ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  async function fetchJson(url, options = {}) {
    const response = await fetch(url, options);
    const data = await response.json().catch(() => ({}));
    if (response.status === 401 && !url.includes('/api/admin/login')) {
      localStorage.removeItem(adminTokenKey);
      window.location.href = 'login.html';
      throw new Error('Session expired. Please log in again.');
    }
    if (!response.ok) {
      throw new Error(data.message || 'Request failed.');
    }
    return data;
  }

  function requireAuth() {
    const token = localStorage.getItem(adminTokenKey);
    if (!token) window.location.href = 'login.html';
  }

  async function loadDashboard() {
    try {
      dashboardStatus.textContent = '';
      const [bookings, contacts, testimonials] = await Promise.all([
        fetchJson('/api/bookings', { headers: authHeaders() }),
        fetchJson('/api/contact', { headers: authHeaders() }),
        fetchJson('/api/testimonials', { headers: authHeaders() }),
      ]);
      totalBookings.textContent = bookings.length;
      newEnquiries.textContent = bookings.filter((booking) => booking.status === 'new').length;
      confirmedCount.textContent = bookings.filter((booking) => booking.status === 'confirmed').length;
      completedCount.textContent = bookings.filter((booking) => booking.status === 'completed').length;
      bookingTable.innerHTML = bookings.length
        ? bookings
            .map(
              (booking) => `
        <tr>
          <td>${escapeHtml(booking.name)}</td>
          <td>${escapeHtml(booking.phone)}</td>
          <td>${escapeHtml(booking.email)}</td>
          <td>${escapeHtml(booking.eventType)}</td>
          <td>${escapeHtml(new Date(booking.eventDate).toLocaleDateString())}</td>
          <td>${escapeHtml(booking.location || 'N/A')}</td>
          <td>${escapeHtml(booking.budget || '—')}</td>
          <td>${escapeHtml(booking.status)}</td>
          <td><button data-id="${escapeHtml(booking._id)}" class="status-button">Update</button> <button data-id="${escapeHtml(booking._id)}" class="delete-booking">Delete</button></td>
        </tr>
      `
            )
            .join('')
        : '<tr><td colspan="9">No booking enquiries yet.</td></tr>';
      contactTable.innerHTML = contacts.length
        ? contacts
            .map(
              (message) => `
        <tr>
          <td>${escapeHtml(message.name)}</td>
          <td>${escapeHtml(message.email)}</td>
          <td>${escapeHtml(message.phone)}</td>
          <td>${escapeHtml(message.subject)}</td>
          <td>${escapeHtml(message.message)}</td>
          <td>${escapeHtml(new Date(message.createdAt).toLocaleString())}</td>
          <td><button data-id="${escapeHtml(message._id)}" class="delete-contact">Delete</button></td>
        </tr>
      `
            )
            .join('')
        : '<tr><td colspan="7">No contact messages yet.</td></tr>';
      testimonialList.innerHTML = testimonials.length
        ? testimonials
            .map(
              (testimonial) => `
        <li>
          <strong>${escapeHtml(testimonial.name)}</strong> — ${escapeHtml(testimonial.eventType)} (${'★'.repeat(Math.min(5, Math.max(1, Number(testimonial.rating) || 5)))})
          <p>${escapeHtml(testimonial.message)}</p>
          <button data-id="${escapeHtml(testimonial._id)}" class="delete-testimonial">Delete</button>
        </li>
      `
            )
            .join('')
        : '<li><p>No testimonials added yet.</p></li>';
      attachAdminActions();
    } catch (error) {
      dashboardStatus.textContent = error.message || 'Unable to load dashboard.';
    }
  }

  function attachAdminActions() {
    document.querySelectorAll('.delete-booking').forEach((button) => {
      button.addEventListener('click', async () => {
        const confirmDelete = confirm('Delete this booking enquiry?');
        if (!confirmDelete) return;
        try {
          await fetchJson(`/api/bookings/${button.dataset.id}`, {
            method: 'DELETE',
            headers: { 'Content-Type': 'application/json', ...authHeaders() },
          });
          loadDashboard();
        } catch (error) {
          dashboardStatus.textContent = error.message;
        }
      });
    });
    document.querySelectorAll('.status-button').forEach((button) => {
      button.addEventListener('click', async () => {
        const newStatus = prompt('Update booking status (new, contacted, confirmed, completed, cancelled):');
        if (!newStatus) return;
        try {
          await fetchJson(`/api/bookings/${button.dataset.id}`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json', ...authHeaders() },
            body: JSON.stringify({ status: newStatus.trim().toLowerCase() }),
          });
          loadDashboard();
        } catch (error) {
          dashboardStatus.textContent = error.message;
        }
      });
    });
    document.querySelectorAll('.delete-contact').forEach((button) => {
      button.addEventListener('click', async () => {
        const confirmDelete = confirm('Delete this contact message?');
        if (!confirmDelete) return;
        try {
          await fetchJson(`/api/contact/${button.dataset.id}`, { method: 'DELETE', headers: authHeaders() });
          loadDashboard();
        } catch (error) {
          dashboardStatus.textContent = error.message;
        }
      });
    });
    document.querySelectorAll('.delete-testimonial').forEach((button) => {
      button.addEventListener('click', async () => {
        const confirmDelete = confirm('Delete this testimonial?');
        if (!confirmDelete) return;
        try {
          await fetchJson(`/api/testimonials/${button.dataset.id}`, { method: 'DELETE', headers: authHeaders() });
          loadDashboard();
        } catch (error) {
          dashboardStatus.textContent = error.message;
        }
      });
    });
  }

  if (testimonialForm) {
    testimonialForm.addEventListener('submit', async (event) => {
      event.preventDefault();
      const formData = new FormData(testimonialForm);
      const body = Object.fromEntries(formData.entries());
      try {
        testimonialStatus.textContent = 'Adding testimonial...';
        await fetchJson('/api/testimonials', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', ...authHeaders() },
          body: JSON.stringify(body),
        });
        testimonialForm.reset();
        testimonialStatus.textContent = 'Testimonial added successfully.';
        loadDashboard();
      } catch (error) {
        testimonialStatus.textContent = error.message || 'Unable to add testimonial.';
      }
    });
  }

  if (loginForm) {
    loginForm.addEventListener('submit', async (event) => {
      event.preventDefault();
      const formData = new FormData(loginForm);
      const body = Object.fromEntries(formData.entries());
      try {
        const result = await fetchJson('/api/admin/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(body),
        });
        localStorage.setItem(adminTokenKey, result.token);
        window.location.href = 'dashboard.html';
      } catch (error) {
        document.getElementById('loginError').textContent = error.message;
      }
    });
  }

  if (dashboardStatus) {
    requireAuth();
    loadDashboard();
  }

  logoutButton?.addEventListener('click', () => {
    localStorage.removeItem(adminTokenKey);
    window.location.href = 'login.html';
  });
});
