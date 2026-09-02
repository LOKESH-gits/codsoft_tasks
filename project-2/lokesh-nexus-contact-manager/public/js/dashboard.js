/**
 * Shared dashboard shell logic: auth guard, theme toggle, current user,
 * sidebar active state, toasts, logout, and API health indicator.
 */
(function () {
  if (!NexusAPI.isAuthenticated()) {
    window.location.href = '/index.html';
    return;
  }

  const themeStored = localStorage.getItem('nexus_theme') || 'dark';
  document.documentElement.setAttribute('data-theme', themeStored);

  const themeToggle = document.getElementById('theme-toggle');
  const sunIcon = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>';
  const moonIcon = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>';

  const paintThemeIcon = () => {
    if (!themeToggle) return;
    const current = document.documentElement.getAttribute('data-theme');
    themeToggle.innerHTML = current === 'light' ? moonIcon : sunIcon;
  };
  paintThemeIcon();

  themeToggle?.addEventListener('click', () => {
    const current = document.documentElement.getAttribute('data-theme');
    const next = current === 'light' ? 'dark' : 'light';
    document.documentElement.setAttribute('data-theme', next);
    localStorage.setItem('nexus_theme', next);
    paintThemeIcon();
  });

  // Highlight the active sidebar link based on current page.
  const currentPage = window.location.pathname.split('/').pop() || 'dashboard.html';
  document.querySelectorAll('.nav-link[data-page]').forEach((link) => {
    if (link.dataset.page === currentPage) link.classList.add('active');
  });

  // Load current user into avatar chip + hero greeting.
  const nameEls = document.querySelectorAll('[data-user-name]');
  const initialsEls = document.querySelectorAll('[data-user-initials]');
  const greetEls = document.querySelectorAll('[data-user-greet]');

  const initialsOf = (name) => name.split(' ').map((p) => p[0]).slice(0, 2).join('').toUpperCase();

  NexusAPI.me()
    .then(({ data }) => {
      const firstName = data.user.name.split(' ')[0];
      nameEls.forEach((el) => (el.textContent = data.user.name));
      initialsEls.forEach((el) => (el.textContent = initialsOf(data.user.name)));
      greetEls.forEach((el) => (el.textContent = `Good day, ${firstName} 👋`));
    })
    .catch((err) => {
      if (err.status === 401) {
        NexusAPI.clearToken();
        window.location.href = '/index.html';
      }
    });

  // Logout
  document.querySelectorAll('[data-action="logout"]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      try {
        await NexusAPI.logout();
      } catch (_e) {
        /* ignore network errors on logout */
      }
      NexusAPI.clearToken();
      window.location.href = '/index.html';
    });
  });

  // API health indicator
  const healthDot = document.getElementById('health-dot');
  if (healthDot) {
    NexusAPI.health()
      .then(() => {
        healthDot.classList.add('healthy');
        healthDot.title = 'API is healthy';
      })
      .catch(() => {
        healthDot.classList.add('unhealthy');
        healthDot.title = 'API is unreachable';
      });
  }

  // ---------------- Toasts ----------------
  const toastStack = document.getElementById('toast-stack');
  window.showToast = (message, type = 'info') => {
    if (!toastStack) return;
    const el = document.createElement('div');
    el.className = `toast ${type}`;
    el.textContent = message;
    toastStack.appendChild(el);
    setTimeout(() => {
      el.style.opacity = '0';
      el.style.transform = 'translateY(8px)';
      el.style.transition = 'all 0.2s ease';
      setTimeout(() => el.remove(), 220);
    }, 3200);
  };

  // ---------------- Confirmation modal ----------------
  const confirmOverlay = document.getElementById('confirm-overlay');
  const confirmTitle = document.getElementById('confirm-title');
  const confirmBody = document.getElementById('confirm-body');
  const confirmYesBtn = document.getElementById('confirm-yes-btn');
  const confirmNoBtn = document.getElementById('confirm-no-btn');
  let confirmResolver = null;

  window.confirmAction = ({ title, body, confirmLabel = 'Confirm' }) => {
    return new Promise((resolve) => {
      confirmResolver = resolve;
      confirmTitle.textContent = title;
      confirmBody.textContent = body;
      confirmYesBtn.textContent = confirmLabel;
      confirmOverlay.classList.add('open');
    });
  };

  confirmYesBtn?.addEventListener('click', () => {
    confirmOverlay.classList.remove('open');
    if (confirmResolver) confirmResolver(true);
  });
  confirmNoBtn?.addEventListener('click', () => {
    confirmOverlay.classList.remove('open');
    if (confirmResolver) confirmResolver(false);
  });

  // Global search bar in topbar -> redirects to contacts page with query.
  const globalSearch = document.getElementById('global-search');
  if (globalSearch) {
    globalSearch.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && globalSearch.value.trim()) {
        window.location.href = `/contacts.html?q=${encodeURIComponent(globalSearch.value.trim())}`;
      }
    });
    window.addEventListener('keydown', (e) => {
      if ((e.key === '/' || (e.metaKey && e.key === 'k')) && document.activeElement !== globalSearch) {
        e.preventDefault();
        globalSearch.focus();
      }
    });
  }

  // ---------------- Home dashboard stats (only on dashboard.html) ----------------
  const statTotal = document.getElementById('stat-total');
  if (statTotal) {
    NexusAPI.dashboardStats()
      .then(({ data }) => {
        document.getElementById('stat-total').textContent = data.totalContacts;
        document.getElementById('stat-favorites').textContent = data.favorites;
        document.getElementById('stat-professional').textContent = data.professional;
        document.getElementById('stat-personal').textContent = data.personal;

        const recentBody = document.getElementById('recent-contacts-body');
        if (recentBody) {
          if (data.recentlyAdded.length === 0) {
            recentBody.innerHTML = '';
            document.getElementById('recent-empty-state').classList.remove('hidden');
          } else {
            recentBody.innerHTML = data.recentlyAdded.map(renderContactRow).join('');
            bindRowActions(recentBody);
          }
        }
      })
      .catch((err) => showToast(err.message || 'Failed to load dashboard statistics', 'error'));
  }

  // Shared row renderer used by dashboard + contacts page.
  window.renderContactRow = function renderContactRow(c) {
    const fullName = `${c.firstName} ${c.lastName || ''}`.trim();
    const initials = initialsOf(fullName || 'NA');
    return `
      <tr data-id="${c._id}">
        <td>
          <div class="contact-name-cell">
            <div class="mini-avatar">${initials}</div>
            <div class="contact-name-cell__meta">
              <div class="contact-name-cell__name">${escapeHtml(fullName)}</div>
              <div class="contact-name-cell__title">${escapeHtml(c.jobTitle || '—')}</div>
            </div>
          </div>
        </td>
        <td>${escapeHtml(c.email || '—')}</td>
        <td>${escapeHtml(c.phone || '—')}</td>
        <td>${escapeHtml(c.company || '—')}</td>
        <td><span class="badge cat-${c.category}">${c.category}</span></td>
        <td>
          <button class="icon-btn favorite-toggle ${c.favorite ? 'is-active' : ''}" data-id="${c._id}" title="Toggle favorite">
            <svg viewBox="0 0 24 24" fill="${c.favorite ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="2"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>
          </button>
        </td>
        <td>
          <div class="row-actions">
            <button class="icon-btn view-contact" data-id="${c._id}" title="View">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
            </button>
            <button class="icon-btn edit-contact" data-id="${c._id}" title="Edit">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
            </button>
            <button class="icon-btn archive-contact" data-id="${c._id}" data-archived="${c.archived}" title="${c.archived ? 'Restore' : 'Archive'}">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="21 8 21 21 3 21 3 8"/><rect x="1" y="3" width="22" height="5"/><line x1="10" y1="12" x2="14" y2="12"/></svg>
            </button>
            <button class="icon-btn delete-contact" data-id="${c._id}" title="Delete">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>
            </button>
          </div>
        </td>
      </tr>`;
  };

  window.escapeHtml = function escapeHtml(str) {
    return String(str).replace(/[&<>"']/g, (m) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
  };

  window.initialsOf = initialsOf;

  window.bindRowActions = function bindRowActions(container) {
    container.querySelectorAll('.favorite-toggle').forEach((btn) => {
      btn.addEventListener('click', async () => {
        try {
          const { data } = await NexusAPI.toggleFavorite(btn.dataset.id);
          showToast(data.favorite ? 'Marked as favorite' : 'Removed from favorites', 'success');
          if (window.reloadContacts) window.reloadContacts();
        } catch (err) {
          showToast(err.message || 'Could not update favorite status', 'error');
        }
      });
    });

    container.querySelectorAll('.archive-contact').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const isArchived = btn.dataset.archived === 'true';
        try {
          if (isArchived) {
            await NexusAPI.restoreContact(btn.dataset.id);
            showToast('Contact restored', 'success');
          } else {
            await NexusAPI.archiveContact(btn.dataset.id);
            showToast('Contact archived', 'success');
          }
          if (window.reloadContacts) window.reloadContacts();
        } catch (err) {
          showToast(err.message || 'Could not update archive status', 'error');
        }
      });
    });

    container.querySelectorAll('.delete-contact').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const ok = await confirmAction({
          title: 'Delete this contact?',
          body: 'This will remove the contact from your active list. This action cannot be undone from the UI.',
          confirmLabel: 'Delete',
        });
        if (!ok) return;
        try {
          await NexusAPI.deleteContact(btn.dataset.id);
          showToast('Contact deleted', 'success');
          if (window.reloadContacts) window.reloadContacts();
        } catch (err) {
          showToast(err.message || 'Could not delete contact', 'error');
        }
      });
    });

    container.querySelectorAll('.view-contact, .edit-contact').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (window.openContactModal) window.openContactModal(btn.dataset.id, btn.classList.contains('view-contact') ? 'view' : 'edit');
      });
    });
  };
})();
