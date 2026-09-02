/**
 * Contacts page: fetch + render list with search, filter, sort, pagination,
 * and the add/edit/view contact modal. Also powers Favorites/Archived/
 * Categories pages via data attributes on <body>.
 */
(function () {
  const tableBody = document.getElementById('contacts-table-body');
  if (!tableBody) return; // Not on a contacts-rendering page.

  const pageMode = document.body.dataset.mode || 'all'; // all | favorites | archived
  const params = new URLSearchParams(window.location.search);

  const state = {
    page: 1,
    limit: 10,
    sortBy: 'createdAt',
    order: 'desc',
    category: params.get('category') || '',
    q: params.get('q') || '',
  };

  const loadingEl = document.getElementById('table-loading');
  const emptyEl = document.getElementById('table-empty');
  const errorEl = document.getElementById('table-error');
  const paginationEl = document.getElementById('pagination');
  const rangeLabelEl = document.getElementById('range-label');
  const searchInput = document.getElementById('contacts-search-input');
  const categorySelect = document.getElementById('category-filter');
  const sortSelect = document.getElementById('sort-select');

  if (searchInput) searchInput.value = state.q;
  if (categorySelect && state.category) categorySelect.value = state.category;

  const setState = (patch) => Object.assign(state, patch);

  const skeletonRows = (n = 5) =>
    Array.from({ length: n })
      .map(
        () => `<tr class="skeleton-row">
          <td><div class="skeleton" style="width:160px;"></div></td>
          <td><div class="skeleton" style="width:140px;"></div></td>
          <td><div class="skeleton" style="width:100px;"></div></td>
          <td><div class="skeleton" style="width:120px;"></div></td>
          <td><div class="skeleton" style="width:80px;"></div></td>
          <td><div class="skeleton" style="width:24px;"></div></td>
          <td><div class="skeleton" style="width:90px;"></div></td>
        </tr>`
      )
      .join('');

  const buildQuery = () => {
    const qs = new URLSearchParams();
    qs.set('page', state.page);
    qs.set('limit', state.limit);
    if (!state.q) {
      qs.set('sortBy', state.sortBy);
      qs.set('order', state.order);
      if (state.category) qs.set('category', state.category);
      if (pageMode === 'favorites') qs.set('favorite', 'true');
      if (pageMode === 'archived') qs.set('archived', 'true');
    }
    return `?${qs.toString()}`;
  };

  const renderPagination = (pagination) => {
    if (!paginationEl) return;
    const { page, totalPages, hasNextPage, hasPreviousPage, totalItems, limit } = pagination;
    const start = totalItems === 0 ? 0 : (page - 1) * limit + 1;
    const end = Math.min(page * limit, totalItems);
    if (rangeLabelEl) rangeLabelEl.textContent = `Showing ${start}-${end} of ${totalItems}`;

    let buttons = '';
    const maxButtons = 5;
    let startPage = Math.max(1, page - Math.floor(maxButtons / 2));
    const endPage = Math.min(totalPages, startPage + maxButtons - 1);
    startPage = Math.max(1, endPage - maxButtons + 1);

    buttons += `<button data-page="${page - 1}" ${!hasPreviousPage ? 'disabled' : ''}>‹</button>`;
    for (let p = startPage; p <= endPage; p += 1) {
      buttons += `<button data-page="${p}" class="${p === page ? 'active' : ''}">${p}</button>`;
    }
    buttons += `<button data-page="${page + 1}" ${!hasNextPage ? 'disabled' : ''}>›</button>`;
    paginationEl.innerHTML = buttons;

    paginationEl.querySelectorAll('button[data-page]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const p = Number(btn.dataset.page);
        if (p >= 1 && p <= totalPages) {
          setState({ page: p });
          load();
        }
      });
    });
  };

  const load = async () => {
    loadingEl?.classList.remove('hidden');
    emptyEl?.classList.add('hidden');
    errorEl?.classList.add('hidden');
    tableBody.innerHTML = skeletonRows();

    try {
      const result = state.q
        ? await NexusAPI.searchContacts(`?q=${encodeURIComponent(state.q)}&page=${state.page}&limit=${state.limit}`)
        : await NexusAPI.listContacts(buildQuery());

      loadingEl?.classList.add('hidden');

      if (result.data.length === 0) {
        tableBody.innerHTML = '';
        emptyEl?.classList.remove('hidden');
        if (paginationEl) paginationEl.innerHTML = '';
        if (rangeLabelEl) rangeLabelEl.textContent = 'Showing 0 of 0';
        return;
      }

      tableBody.innerHTML = result.data.map(renderContactRow).join('');
      bindRowActions(tableBody);
      if (result.pagination) renderPagination(result.pagination);
    } catch (err) {
      loadingEl?.classList.add('hidden');
      tableBody.innerHTML = '';
      if (errorEl) {
        errorEl.classList.remove('hidden');
        const msgEl = errorEl.querySelector('[data-error-message]');
        if (msgEl) msgEl.textContent = err.message || 'Something went wrong while loading contacts.';
      }
    }
  };

  window.reloadContacts = load;

  searchInput?.addEventListener('input', debounce(() => {
    setState({ q: searchInput.value.trim(), page: 1 });
    load();
  }, 350));

  categorySelect?.addEventListener('change', () => {
    setState({ category: categorySelect.value, page: 1 });
    load();
  });

  sortSelect?.addEventListener('change', () => {
    const [sortBy, order] = sortSelect.value.split(':');
    setState({ sortBy, order, page: 1 });
    load();
  });

  document.querySelectorAll('th[data-sort]').forEach((th) => {
    th.addEventListener('click', () => {
      const field = th.dataset.sort;
      const order = state.sortBy === field && state.order === 'asc' ? 'desc' : 'asc';
      setState({ sortBy: field, order, page: 1 });
      load();
    });
  });

  function debounce(fn, wait) {
    let t;
    return (...args) => {
      clearTimeout(t);
      t = setTimeout(() => fn(...args), wait);
    };
  }

  // ---------------- Add / Edit / View modal ----------------
  const modalOverlay = document.getElementById('contact-modal-overlay');
  const modalTitle = document.getElementById('contact-modal-title');
  const contactForm = document.getElementById('contact-form');
  const addContactBtn = document.getElementById('add-contact-btn');
  const closeModalBtn = document.getElementById('close-contact-modal');
  const saveContactBtn = document.getElementById('save-contact-btn');
  let editingId = null;

  const openModal = () => modalOverlay?.classList.add('open');
  const closeModal = () => {
    modalOverlay?.classList.remove('open');
    contactForm?.reset();
    editingId = null;
    setFormDisabled(false);
    document.querySelectorAll('#contact-form .field-group').forEach((g) => g.classList.remove('has-error'));
  };

  const setFormDisabled = (disabled) => {
    if (!contactForm) return;
    Array.from(contactForm.elements).forEach((el) => { el.disabled = disabled; });
    saveContactBtn.classList.toggle('hidden', disabled);
  };

  addContactBtn?.addEventListener('click', () => {
    editingId = null;
    modalTitle.textContent = 'Add contact';
    setFormDisabled(false);
    openModal();
  });

  closeModalBtn?.addEventListener('click', closeModal);
  modalOverlay?.addEventListener('click', (e) => { if (e.target === modalOverlay) closeModal(); });

  window.openContactModal = async (id, mode) => {
    editingId = id;
    modalTitle.textContent = mode === 'view' ? 'Contact details' : 'Edit contact';
    openModal();
    try {
      const { data } = await NexusAPI.getContact(id);
      Object.entries(data).forEach(([key, value]) => {
        const input = contactForm.querySelector(`[name="${key}"]`);
        if (!input) return;
        if (key === 'tags') input.value = (value || []).join(', ');
        else input.value = value ?? '';
      });
      setFormDisabled(mode === 'view');
    } catch (err) {
      showToast(err.message || 'Could not load contact', 'error');
      closeModal();
    }
  };

  contactForm?.addEventListener('submit', async (e) => {
    e.preventDefault();
    document.querySelectorAll('#contact-form .field-group').forEach((g) => g.classList.remove('has-error'));

    const formData = new FormData(contactForm);
    const payload = Object.fromEntries(formData.entries());
    payload.tags = payload.tags ? payload.tags.split(',').map((t) => t.trim()).filter(Boolean) : [];
    if (!payload.category) delete payload.category;

    saveContactBtn.disabled = true;
    saveContactBtn.textContent = 'Saving…';

    try {
      if (editingId) {
        await NexusAPI.updateContact(editingId, payload);
        showToast('Contact updated', 'success');
      } else {
        await NexusAPI.createContact(payload);
        showToast('Contact created', 'success');
      }
      closeModal();
      load();
    } catch (err) {
      if (Array.isArray(err.errors)) {
        err.errors.forEach((fe) => {
          const input = contactForm.querySelector(`[name="${fe.field}"]`);
          input?.closest('.field-group')?.classList.add('has-error');
        });
      }
      showToast(err.message || 'Could not save contact', 'error');
    } finally {
      saveContactBtn.disabled = false;
      saveContactBtn.textContent = 'Save contact';
    }
  });

  load();
})();
