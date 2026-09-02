// StudentSphere API Dashboard — LOKESH B
// Vanilla JS SPA controller: auth, CRUD, analytics, API explorer, theming.

(() => {
  'use strict';

  const API_BASE = ''; // same origin
  const DEPARTMENTS = ['CSE', 'ECE', 'EEE', 'MECH', 'CIVIL', 'IT'];
  const STATE = {
    token: localStorage.getItem('ss_token') || null,
    user: JSON.parse(localStorage.getItem('ss_user') || 'null'),
    students: { page: 1, limit: 8, filters: {} },
    courses: { page: 1, limit: 8, filters: {} },
    enrollments: { page: 1, limit: 8, filters: {} },
    cache: { students: [], courses: [] },
  };

  // NOTE: This app uses localStorage only for the JWT/user (not artifact sandbox storage).
  // It is a standalone Node/Express deliverable, not a Claude artifact.

  // ---------- Toasts ----------
  function toast(title, msg, type = 'default') {
    const stack = document.getElementById('toastStack');
    const el = document.createElement('div');
    el.className = `toast ${type}`;
    el.innerHTML = `<div class="t-title">${escapeHtml(title)}</div><div class="t-msg">${escapeHtml(msg || '')}</div>`;
    stack.appendChild(el);
    setTimeout(() => el.remove(), 4200);
  }

  function escapeHtml(str) {
    if (str === null || str === undefined) return '';
    return String(str).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }

  // ---------- API client ----------
  async function api(path, { method = 'GET', body, auth = true } = {}) {
    const headers = { 'Content-Type': 'application/json' };
    if (auth && STATE.token) headers.Authorization = `Bearer ${STATE.token}`;
    const start = performance.now();
    let res, json;
    try {
      res = await fetch(API_BASE + path, {
        method,
        headers,
        body: body !== undefined ? JSON.stringify(body) : undefined,
      });
      json = await res.json().catch(() => ({}));
    } catch (err) {
      throw new Error('Network error — is the API server running?');
    }
    const timeMs = Math.round(performance.now() - start);
    if (!res.ok) {
      const err = new Error(json.message || `Request failed (${res.status})`);
      err.status = res.status;
      err.body = json;
      err.timeMs = timeMs;
      throw err;
    }
    json.__status = res.status;
    json.__timeMs = timeMs;
    return json;
  }

  // ---------- Auth ----------
  function saveSession(token, user) {
    STATE.token = token;
    STATE.user = user;
    if (token) localStorage.setItem('ss_token', token); else localStorage.removeItem('ss_token');
    if (user) localStorage.setItem('ss_user', JSON.stringify(user)); else localStorage.removeItem('ss_user');
  }

  function canWrite() {
    return STATE.user && ['ADMIN', 'STAFF'].includes(STATE.user.role);
  }
  function isAdmin() {
    return STATE.user && STATE.user.role === 'ADMIN';
  }

  document.getElementById('loginForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const email = document.getElementById('loginEmail').value.trim();
    const password = document.getElementById('loginPassword').value;
    const errEl = document.getElementById('loginError');
    errEl.textContent = '';
    const btn = document.getElementById('loginSubmit');
    btn.disabled = true;
    try {
      const res = await api('/api/auth/login', { method: 'POST', body: { email, password }, auth: false });
      saveSession(res.data.token, res.data.user);
      enterApp();
    } catch (err) {
      errEl.textContent = err.message || 'Login failed';
    } finally {
      btn.disabled = false;
    }
  });

  document.getElementById('continueViewer').addEventListener('click', () => {
    saveSession(null, { name: 'Guest', role: 'GUEST' });
    enterApp();
  });

  document.getElementById('logoutBtn').addEventListener('click', () => {
    saveSession(null, null);
    location.reload();
  });

  function enterApp() {
    document.getElementById('loginScreen').style.display = 'none';
    document.getElementById('appShell').style.display = 'flex';
    const userLabel = STATE.user ? `${STATE.user.name} · ${STATE.user.role}` : 'Guest';
    document.getElementById('sidebarUser').textContent = userLabel;
    populateDepartmentSelects();
    initNav();
    loadHealth();
    switchView('dashboard');
    setInterval(loadHealth, 30000);
  }

  // ---------- Navigation ----------
  const VIEW_TITLES = {
    dashboard: ['Dashboard', 'Smart Student Records. Powerful Academic Management.'],
    students: ['Students', 'Manage student records across every department'],
    courses: ['Courses', 'Manage the course catalog and capacity'],
    enrollments: ['Enrollments', 'Track enrollment, attendance, and grades'],
    analytics: ['Analytics', 'Academic performance and distribution insights'],
    explorer: ['API Explorer', 'Send live requests to the StudentSphere API'],
    health: ['System Health', 'Live status of the API and database'],
  };

  function initNav() {
    document.querySelectorAll('.nav-item').forEach((item) => {
      item.addEventListener('click', () => {
        const view = item.dataset.view;
        if (view === 'docs-link') {
          window.open('/api-docs', '_blank');
          return;
        }
        switchView(view);
        document.getElementById('sidebar').classList.remove('open');
      });
    });
    document.getElementById('mobileToggle').addEventListener('click', () => {
      document.getElementById('sidebar').classList.toggle('open');
    });
    document.getElementById('refreshBtn').addEventListener('click', () => switchView(currentView, true));
  }

  let currentView = 'dashboard';
  function switchView(view, force) {
    if (view === currentView && !force) return;
    currentView = view;
    document.querySelectorAll('.nav-item').forEach((n) => n.classList.toggle('active', n.dataset.view === view));
    document.querySelectorAll('.view').forEach((v) => v.classList.remove('active'));
    document.getElementById(`view-${view}`).classList.add('active');
    const [title, sub] = VIEW_TITLES[view];
    document.getElementById('pageTitle').textContent = title;
    document.getElementById('pageSub').textContent = sub;

    if (view === 'dashboard') loadDashboard();
    if (view === 'students') loadStudents();
    if (view === 'courses') loadCourses();
    if (view === 'enrollments') loadEnrollments();
    if (view === 'analytics') loadAnalytics();
    if (view === 'health') loadHealthPage();
  }

  // ---------- Theme ----------
  const savedTheme = localStorage.getItem('ss_theme') || 'dark';
  document.documentElement.setAttribute('data-theme', savedTheme);
  document.getElementById('themeToggle').addEventListener('click', () => {
    const cur = document.documentElement.getAttribute('data-theme');
    const next = cur === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', next);
    localStorage.setItem('ss_theme', next);
  });

  // ---------- Health ----------
  async function loadHealth() {
    const pill = document.getElementById('healthPill');
    try {
      const res = await api('/api/health', { auth: false });
      const ok = res.data.status === 'healthy';
      pill.className = `pill ${ok ? 'status-ok' : 'status-bad'}`;
      pill.innerHTML = `<span class="dot"></span> ${ok ? 'All systems operational' : 'Degraded'}`;
      window.__lastHealth = res.data;
    } catch {
      pill.className = 'pill status-bad';
      pill.innerHTML = `<span class="dot"></span> API unreachable`;
    }
  }

  async function loadHealthPage() {
    try {
      const res = await api('/api/health', { auth: false });
      const d = res.data;
      document.getElementById('healthStatusVal').textContent = d.status;
      document.getElementById('healthDbVal').textContent = d.database;
      document.getElementById('healthUptimeVal').textContent = formatUptime(d.uptime);
      document.getElementById('healthVersionVal').textContent = `v${d.version}`;

      const versionRes = await api('/api/version', { auth: false }).catch(() => null);
      document.getElementById('devConsole').innerHTML = [
        row('API Base URL', location.origin),
        row('Environment', d.environment),
        row('API Version', d.version),
        row('Database Status', d.database),
        row('Server Uptime', formatUptime(d.uptime)),
        row('Last Checked', new Date(d.timestamp).toLocaleString()),
        row('Author', versionRes ? versionRes.data.author : 'LOKESH B'),
      ].join('');
    } catch {
      document.getElementById('healthStatusVal').textContent = 'offline';
    }
  }
  function row(label, value) {
    return `<div style="display:flex; justify-content:space-between; border-bottom:1px solid var(--glass-border); padding:6px 0;"><span>${escapeHtml(label)}</span><span style="color:var(--text)">${escapeHtml(value)}</span></div>`;
  }
  function formatUptime(seconds) {
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    const s = Math.floor(seconds % 60);
    return `${h}h ${m}m ${s}s`;
  }

  // ---------- Dashboard ----------
  async function loadDashboard() {
    const cardsEl = document.getElementById('metricCards');
    cardsEl.innerHTML = Array.from({ length: 4 }).map(() => `<div class="card metric-card"><div class="skeleton" style="height:60px;"></div></div>`).join('');
    try {
      const overview = STATE.user && STATE.user.role !== 'GUEST'
        ? await api('/api/analytics/overview').catch(() => null)
        : null;

      let data = overview ? overview.data : null;
      if (!data) {
        // Guests without analytics access: derive light counts from list endpoints
        const [s, c, e] = await Promise.all([
          api('/api/students?limit=1', { auth: false }),
          api('/api/courses?limit=1', { auth: false }),
          api('/api/enrollments?limit=1', { auth: false }),
        ]);
        data = {
          totalStudents: s.meta.pagination.total,
          activeStudents: '—',
          totalCourses: c.meta.pagination.total,
          totalEnrollments: e.meta.pagination.total,
          averageAttendance: '—',
          studentsByDepartment: [],
        };
      }

      cardsEl.innerHTML = `
        ${metricCard('◎', data.totalStudents, 'Total Students')}
        ${metricCard('✓', data.activeStudents, 'Active Students')}
        ${metricCard('▣', data.totalCourses, 'Total Courses')}
        ${metricCard('⇄', data.totalEnrollments, 'Enrollments')}
      `;
      // Insert avg attendance as a 5th-style stat inline in dept card area
      document.getElementById('deptDistribution').innerHTML = renderBars(
        (data.studentsByDepartment || []).map((d) => ({ label: d.department, value: d.count })),
      ) || `<div class="empty-state">No department data yet</div>`;

      document.getElementById('dashHealthEyebrow').textContent = window.__lastHealth ? window.__lastHealth.status : '—';
      document.getElementById('dashHealthBody').innerHTML = window.__lastHealth
        ? [row('Database', window.__lastHealth.database), row('Uptime', formatUptime(window.__lastHealth.uptime)), row('Avg Attendance', `${data.averageAttendance}${typeof data.averageAttendance === 'number' ? '%' : ''}`)].join('')
        : 'Checking…';
    } catch (err) {
      cardsEl.innerHTML = `<div class="card empty-state">Could not load dashboard metrics. ${escapeHtml(err.message)}</div>`;
    }

    // Recent students / enrollments
    try {
      const s = await api('/api/students?sortBy=createdAt&order=desc&limit=5', { auth: false });
      document.querySelector('#recentStudentsTable tbody').innerHTML = s.data.map((st) => `
        <tr><td>${escapeHtml(st.firstName)} ${escapeHtml(st.lastName)}</td><td>${escapeHtml(st.department)}</td><td>${st.year}</td><td>${statusBadge(st.status)}</td></tr>
      `).join('') || emptyRow(4);
    } catch { /* noop */ }

    try {
      const e = await api('/api/enrollments?sortBy=createdAt&order=desc&limit=5', { auth: false });
      document.querySelector('#recentEnrollmentsTable tbody').innerHTML = e.data.map((en) => `
        <tr><td>${escapeHtml(en.student?.firstName || '')} ${escapeHtml(en.student?.lastName || '')}</td><td>${escapeHtml(en.course?.courseName || '')}</td><td>${statusBadge(en.status)}</td></tr>
      `).join('') || emptyRow(3);
    } catch { /* noop */ }
  }

  function metricCard(icon, value, label) {
    return `<div class="card metric-card">
      <div class="metric-icon">${icon}</div>
      <div class="metric-value">${value ?? '—'}</div>
      <div class="metric-label">${label}</div>
      <div class="metric-trend">● live</div>
    </div>`;
  }
  function emptyRow(cols) {
    return `<tr><td colspan="${cols}" style="text-align:center; color:var(--text-dim); padding:20px;">No data yet</td></tr>`;
  }
  function statusBadge(status) {
    return `<span class="badge badge-${status}">${status}</span>`;
  }
  function renderBars(items) {
    const max = Math.max(...items.map((i) => i.value), 1);
    return items.map((i) => `
      <div class="bar-row">
        <div class="bar-label">${escapeHtml(i.label)}</div>
        <div class="bar-track"><div class="bar-fill" style="width:${(i.value / max) * 100}%"></div></div>
        <div class="bar-value">${i.value}</div>
      </div>
    `).join('');
  }

  // ---------- Departments select population ----------
  function populateDepartmentSelects() {
    const targets = ['studentDeptFilter', 'courseDeptFilter', 'sf_department', 'cf_department'];
    targets.forEach((id) => {
      const el = document.getElementById(id);
      if (!el) return;
      DEPARTMENTS.forEach((d) => {
        const opt = document.createElement('option');
        opt.value = d; opt.textContent = d;
        el.appendChild(opt);
      });
    });
    const yearFilter = document.getElementById('studentYearFilter');
    [1, 2, 3, 4].forEach((y) => {
      const opt = document.createElement('option');
      opt.value = y; opt.textContent = `Year ${y}`;
      yearFilter.appendChild(opt);
    });
    const statusFilter = document.getElementById('studentStatusFilter');
    ['active', 'inactive', 'graduated', 'suspended'].forEach((s) => {
      const opt = document.createElement('option');
      opt.value = s; opt.textContent = s;
      statusFilter.appendChild(opt);
    });
    const enrollStatus = document.getElementById('enrollmentStatusFilter');
    ['enrolled', 'completed', 'dropped'].forEach((s) => {
      const opt = document.createElement('option');
      opt.value = s; opt.textContent = s;
      enrollStatus.appendChild(opt);
    });
  }

  // ---------- Students ----------
  let studentSearchTimer;
  document.getElementById('studentSearch').addEventListener('input', (e) => {
    clearTimeout(studentSearchTimer);
    studentSearchTimer = setTimeout(() => {
      STATE.students.filters.search = e.target.value.trim() || undefined;
      STATE.students.page = 1;
      loadStudents();
    }, 300);
  });
  ['studentDeptFilter', 'studentYearFilter', 'studentStatusFilter'].forEach((id) => {
    document.getElementById(id).addEventListener('change', (e) => {
      const key = id.replace('student', '').replace('Filter', '').toLowerCase();
      STATE.students.filters[key] = e.target.value || undefined;
      STATE.students.page = 1;
      loadStudents();
    });
  });

  async function loadStudents() {
    const tbody = document.getElementById('studentsTableBody');
    tbody.innerHTML = `<tr><td colspan="7"><div class="skeleton" style="height:20px;"></div></td></tr>`;
    const q = new URLSearchParams({
      page: STATE.students.page,
      limit: STATE.students.limit,
      ...cleanFilters(STATE.students.filters),
    });
    try {
      const res = await api(`/api/students?${q.toString()}`, { auth: false });
      STATE.cache.students = res.data;
      if (res.data.length === 0) {
        tbody.innerHTML = `<tr><td colspan="7" class="empty-state">No students match your filters</td></tr>`;
      } else {
        tbody.innerHTML = res.data.map((s) => `
          <tr>
            <td>${escapeHtml(s.studentId)}</td>
            <td>${escapeHtml(s.firstName)} ${escapeHtml(s.lastName)}</td>
            <td>${escapeHtml(s.email)}</td>
            <td>${escapeHtml(s.department)}</td>
            <td>${s.year}</td>
            <td>${statusBadge(s.status)}</td>
            <td><div class="row-actions">
              ${canWrite() ? `<button data-edit-student="${s.id}" title="Edit">✎</button>` : ''}
              ${isAdmin() ? `<button data-delete-student="${s.id}" title="Delete">🗑</button>` : ''}
            </div></td>
          </tr>
        `).join('');
      }
      renderPagination('studentsPagination', res.meta.pagination, (p) => { STATE.students.page = p; loadStudents(); });
      populateEnrollmentStudentOptions();
    } catch (err) {
      tbody.innerHTML = `<tr><td colspan="7" class="empty-state">${escapeHtml(err.message)}</td></tr>`;
    }
  }

  function cleanFilters(obj) {
    const out = {};
    Object.entries(obj).forEach(([k, v]) => { if (v !== undefined && v !== '') out[k] = v; });
    return out;
  }

  function renderPagination(elId, pagination, onPage) {
    const el = document.getElementById(elId);
    el.innerHTML = '';
    const info = document.createElement('span');
    info.textContent = `Page ${pagination.page} of ${pagination.totalPages} · ${pagination.total} total`;
    const btns = document.createElement('div');
    btns.className = 'btns';
    const prev = document.createElement('button');
    prev.className = 'btn btn-sm'; prev.textContent = '← Prev'; prev.disabled = !pagination.hasPrevPage;
    prev.onclick = () => onPage(pagination.page - 1);
    const next = document.createElement('button');
    next.className = 'btn btn-sm'; next.textContent = 'Next →'; next.disabled = !pagination.hasNextPage;
    next.onclick = () => onPage(pagination.page + 1);
    btns.append(prev, next);
    el.append(info, btns);
  }

  document.getElementById('studentsTableBody').addEventListener('click', (e) => {
    const editId = e.target.closest('[data-edit-student]')?.dataset.editStudent;
    const delId = e.target.closest('[data-delete-student]')?.dataset.deleteStudent;
    if (editId) openStudentModal(STATE.cache.students.find((s) => s.id === editId));
    if (delId) confirmDelete('student', delId, 'This will permanently remove the student and their enrollments.');
  });

  document.getElementById('addStudentBtn').addEventListener('click', () => openStudentModal(null));

  function openStudentModal(student) {
    document.getElementById('studentModalTitle').textContent = student ? 'Edit Student' : 'Add Student';
    document.getElementById('studentFormId').value = student?.id || '';
    document.getElementById('sf_studentId').value = student?.studentId || '';
    document.getElementById('sf_firstName').value = student?.firstName || '';
    document.getElementById('sf_lastName').value = student?.lastName || '';
    document.getElementById('sf_email').value = student?.email || '';
    document.getElementById('sf_phone').value = student?.phone || '';
    document.getElementById('sf_department').value = student?.department || DEPARTMENTS[0];
    document.getElementById('sf_year').value = student?.year || 1;
    document.getElementById('sf_semester').value = student?.semester || 1;
    document.getElementById('sf_address').value = student?.address || '';
    document.getElementById('sf_status').value = student?.status || 'active';
    openModal('studentModalOverlay');
  }

  document.getElementById('studentForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const id = document.getElementById('studentFormId').value;
    const payload = {
      studentId: document.getElementById('sf_studentId').value,
      firstName: document.getElementById('sf_firstName').value,
      lastName: document.getElementById('sf_lastName').value,
      email: document.getElementById('sf_email').value,
      phone: document.getElementById('sf_phone').value || undefined,
      department: document.getElementById('sf_department').value,
      year: Number(document.getElementById('sf_year').value),
      semester: Number(document.getElementById('sf_semester').value),
      address: document.getElementById('sf_address').value || undefined,
      status: document.getElementById('sf_status').value,
    };
    try {
      if (id) {
        await api(`/api/students/${id}`, { method: 'PATCH', body: payload });
        toast('Student updated', `${payload.firstName} ${payload.lastName} was updated.`, 'success');
      } else {
        await api('/api/students', { method: 'POST', body: payload });
        toast('Student created', `${payload.firstName} ${payload.lastName} was added.`, 'success');
      }
      closeModal('studentModalOverlay');
      loadStudents();
    } catch (err) {
      toast('Save failed', err.message, 'error');
    }
  });

  document.getElementById('exportStudentsCsv').addEventListener('click', () => {
    const rows = STATE.cache.students;
    if (!rows.length) { toast('Nothing to export', 'Load some students first.', 'error'); return; }
    const headers = ['studentId', 'firstName', 'lastName', 'email', 'department', 'year', 'semester', 'status'];
    const csv = [headers.join(',')].concat(
      rows.map((r) => headers.map((h) => `"${String(r[h] ?? '').replace(/"/g, '""')}"`).join(','))
    ).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = 'studentsphere-students.csv';
    a.click();
    URL.revokeObjectURL(url);
    toast('Export ready', 'CSV download started.', 'success');
  });

  // ---------- Courses ----------
  let courseSearchTimer;
  document.getElementById('courseSearch').addEventListener('input', (e) => {
    clearTimeout(courseSearchTimer);
    courseSearchTimer = setTimeout(() => {
      STATE.courses.filters.search = e.target.value.trim() || undefined;
      STATE.courses.page = 1;
      loadCourses();
    }, 300);
  });
  document.getElementById('courseDeptFilter').addEventListener('change', (e) => {
    STATE.courses.filters.department = e.target.value || undefined;
    STATE.courses.page = 1;
    loadCourses();
  });

  async function loadCourses() {
    const tbody = document.getElementById('coursesTableBody');
    tbody.innerHTML = `<tr><td colspan="7"><div class="skeleton" style="height:20px;"></div></td></tr>`;
    const q = new URLSearchParams({ page: STATE.courses.page, limit: STATE.courses.limit, ...cleanFilters(STATE.courses.filters) });
    try {
      const res = await api(`/api/courses?${q.toString()}`, { auth: false });
      STATE.cache.courses = res.data;
      tbody.innerHTML = res.data.length ? res.data.map((c) => `
        <tr>
          <td>${escapeHtml(c.courseCode)}</td>
          <td>${escapeHtml(c.courseName)}</td>
          <td>${escapeHtml(c.department)}</td>
          <td>${escapeHtml(c.instructor)}</td>
          <td>${c.credits}</td>
          <td>${c.enrolledCount ?? c._count?.enrollments ?? 0} / ${c.capacity}</td>
          <td><div class="row-actions">
            ${canWrite() ? `<button data-edit-course="${c.id}" title="Edit">✎</button>` : ''}
            ${isAdmin() ? `<button data-delete-course="${c.id}" title="Delete">🗑</button>` : ''}
          </div></td>
        </tr>
      `).join('') : `<tr><td colspan="7" class="empty-state">No courses match your filters</td></tr>`;
      renderPagination('coursesPagination', res.meta.pagination, (p) => { STATE.courses.page = p; loadCourses(); });
      populateEnrollmentCourseOptions();
    } catch (err) {
      tbody.innerHTML = `<tr><td colspan="7" class="empty-state">${escapeHtml(err.message)}</td></tr>`;
    }
  }

  document.getElementById('coursesTableBody').addEventListener('click', (e) => {
    const editId = e.target.closest('[data-edit-course]')?.dataset.editCourse;
    const delId = e.target.closest('[data-delete-course]')?.dataset.deleteCourse;
    if (editId) openCourseModal(STATE.cache.courses.find((c) => c.id === editId));
    if (delId) confirmDelete('course', delId, 'This will permanently remove the course and its enrollments.');
  });

  document.getElementById('addCourseBtn').addEventListener('click', () => openCourseModal(null));

  function openCourseModal(course) {
    document.getElementById('courseModalTitle').textContent = course ? 'Edit Course' : 'Add Course';
    document.getElementById('courseFormId').value = course?.id || '';
    document.getElementById('cf_courseCode').value = course?.courseCode || '';
    document.getElementById('cf_courseName').value = course?.courseName || '';
    document.getElementById('cf_department').value = course?.department || DEPARTMENTS[0];
    document.getElementById('cf_credits').value = course?.credits || 3;
    document.getElementById('cf_capacity').value = course?.capacity || 50;
    document.getElementById('cf_instructor').value = course?.instructor || '';
    document.getElementById('cf_description').value = course?.description || '';
    openModal('courseModalOverlay');
  }

  document.getElementById('courseForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const id = document.getElementById('courseFormId').value;
    const payload = {
      courseCode: document.getElementById('cf_courseCode').value,
      courseName: document.getElementById('cf_courseName').value,
      department: document.getElementById('cf_department').value,
      credits: Number(document.getElementById('cf_credits').value),
      capacity: Number(document.getElementById('cf_capacity').value),
      instructor: document.getElementById('cf_instructor').value,
      description: document.getElementById('cf_description').value || undefined,
    };
    try {
      if (id) {
        await api(`/api/courses/${id}`, { method: 'PATCH', body: payload });
        toast('Course updated', payload.courseName, 'success');
      } else {
        await api('/api/courses', { method: 'POST', body: payload });
        toast('Course created', payload.courseName, 'success');
      }
      closeModal('courseModalOverlay');
      loadCourses();
    } catch (err) {
      toast('Save failed', err.message, 'error');
    }
  });

  // ---------- Enrollments ----------
  ['enrollmentStudentFilter', 'enrollmentCourseFilter', 'enrollmentStatusFilter'].forEach((id) => {
    document.getElementById(id).addEventListener('change', (e) => {
      const key = id.replace('enrollment', '').replace('Filter', '');
      const map = { Student: 'studentId', Course: 'courseId', Status: 'status' };
      STATE.enrollments.filters[map[key]] = e.target.value || undefined;
      STATE.enrollments.page = 1;
      loadEnrollments();
    });
  });

  async function loadEnrollments() {
    const tbody = document.getElementById('enrollmentsTableBody');
    tbody.innerHTML = `<tr><td colspan="7"><div class="skeleton" style="height:20px;"></div></td></tr>`;
    const q = new URLSearchParams({ page: STATE.enrollments.page, limit: STATE.enrollments.limit, ...cleanFilters(STATE.enrollments.filters) });
    try {
      const res = await api(`/api/enrollments?${q.toString()}`, { auth: false });
      STATE.cache.enrollments = res.data;
      tbody.innerHTML = res.data.length ? res.data.map((en) => `
        <tr>
          <td>${escapeHtml(en.student?.firstName)} ${escapeHtml(en.student?.lastName)}</td>
          <td>${escapeHtml(en.course?.courseName)}</td>
          <td>${new Date(en.enrollmentDate).toLocaleDateString()}</td>
          <td>${en.attendance}%</td>
          <td>${en.grade ? escapeHtml(en.grade) : '—'}</td>
          <td>${statusBadge(en.status)}</td>
          <td><div class="row-actions">
            ${canWrite() ? `<button data-edit-enrollment="${en.id}" title="Edit">✎</button>` : ''}
            ${canWrite() ? `<button data-delete-enrollment="${en.id}" title="Delete">🗑</button>` : ''}
          </div></td>
        </tr>
      `).join('') : `<tr><td colspan="7" class="empty-state">No enrollments match your filters</td></tr>`;
      renderPagination('enrollmentsPagination', res.meta.pagination, (p) => { STATE.enrollments.page = p; loadEnrollments(); });
    } catch (err) {
      tbody.innerHTML = `<tr><td colspan="7" class="empty-state">${escapeHtml(err.message)}</td></tr>`;
    }
  }

  document.getElementById('enrollmentsTableBody').addEventListener('click', (e) => {
    const editId = e.target.closest('[data-edit-enrollment]')?.dataset.editEnrollment;
    const delId = e.target.closest('[data-delete-enrollment]')?.dataset.deleteEnrollment;
    if (editId) openEnrollmentModal(STATE.cache.enrollments.find((x) => x.id === editId));
    if (delId) confirmDelete('enrollment', delId, 'This will permanently remove the enrollment record.');
  });

  document.getElementById('addEnrollmentBtn').addEventListener('click', async () => {
    await Promise.all([populateEnrollmentStudentOptions(true), populateEnrollmentCourseOptions(true)]);
    openEnrollmentModal(null);
  });

  async function populateEnrollmentStudentOptions(forceFetch) {
    const sel = document.getElementById('ef_studentId');
    const filterSel = document.getElementById('enrollmentStudentFilter');
    let list = STATE.cache.students;
    if (forceFetch || !list.length) {
      const res = await api('/api/students?limit=100', { auth: false }).catch(() => null);
      list = res ? res.data : [];
    }
    sel.innerHTML = list.map((s) => `<option value="${s.id}">${escapeHtml(s.firstName)} ${escapeHtml(s.lastName)} (${escapeHtml(s.studentId)})</option>`).join('');
    if (filterSel.children.length <= 1) {
      filterSel.innerHTML += list.map((s) => `<option value="${s.id}">${escapeHtml(s.firstName)} ${escapeHtml(s.lastName)}</option>`).join('');
    }
  }
  async function populateEnrollmentCourseOptions(forceFetch) {
    const sel = document.getElementById('ef_courseId');
    const filterSel = document.getElementById('enrollmentCourseFilter');
    let list = STATE.cache.courses;
    if (forceFetch || !list.length) {
      const res = await api('/api/courses?limit=100', { auth: false }).catch(() => null);
      list = res ? res.data : [];
    }
    sel.innerHTML = list.map((c) => `<option value="${c.id}">${escapeHtml(c.courseCode)} — ${escapeHtml(c.courseName)}</option>`).join('');
    if (filterSel.children.length <= 1) {
      filterSel.innerHTML += list.map((c) => `<option value="${c.id}">${escapeHtml(c.courseCode)}</option>`).join('');
    }
  }

  function openEnrollmentModal(enrollment) {
    document.getElementById('enrollmentModalTitle').textContent = enrollment ? 'Edit Enrollment' : 'New Enrollment';
    document.getElementById('enrollmentFormId').value = enrollment?.id || '';
    if (enrollment) {
      document.getElementById('ef_studentId').value = enrollment.studentId;
      document.getElementById('ef_courseId').value = enrollment.courseId;
    }
    document.getElementById('ef_attendance').value = enrollment?.attendance ?? '';
    document.getElementById('ef_grade').value = enrollment?.grade || '';
    document.getElementById('ef_status').value = enrollment?.status || 'enrolled';
    document.getElementById('ef_studentId').disabled = !!enrollment;
    document.getElementById('ef_courseId').disabled = !!enrollment;
    openModal('enrollmentModalOverlay');
  }

  document.getElementById('enrollmentForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const id = document.getElementById('enrollmentFormId').value;
    try {
      if (id) {
        const payload = {
          attendance: document.getElementById('ef_attendance').value ? Number(document.getElementById('ef_attendance').value) : undefined,
          grade: document.getElementById('ef_grade').value || undefined,
          status: document.getElementById('ef_status').value,
        };
        await api(`/api/enrollments/${id}`, { method: 'PATCH', body: payload });
        toast('Enrollment updated', '', 'success');
      } else {
        const payload = {
          studentId: document.getElementById('ef_studentId').value,
          courseId: document.getElementById('ef_courseId').value,
          attendance: document.getElementById('ef_attendance').value ? Number(document.getElementById('ef_attendance').value) : undefined,
          grade: document.getElementById('ef_grade').value || undefined,
          status: document.getElementById('ef_status').value,
        };
        await api('/api/enrollments', { method: 'POST', body: payload });
        toast('Enrollment created', '', 'success');
      }
      closeModal('enrollmentModalOverlay');
      loadEnrollments();
    } catch (err) {
      toast('Save failed', err.message, 'error');
    }
  });

  // ---------- Analytics ----------
  async function loadAnalytics() {
    const guestNote = `<div class="empty-state">Sign in as Admin or Staff to view analytics</div>`;
    if (!STATE.user || STATE.user.role === 'GUEST') {
      ['analyticsDeptBars', 'analyticsYearBars', 'analyticsTopCourses', 'analyticsEnrollStatus'].forEach((id) => {
        document.getElementById(id).innerHTML = guestNote;
      });
      return;
    }
    try {
      const [students, courses, enrollments] = await Promise.all([
        api('/api/analytics/students'),
        api('/api/analytics/courses'),
        api('/api/analytics/enrollments'),
      ]);
      document.getElementById('analyticsDeptBars').innerHTML = renderBars(
        students.data.byDepartment.map((d) => ({ label: d.department, value: d.count }))
      ) || emptyMsg();
      document.getElementById('analyticsYearBars').innerHTML = renderBars(
        students.data.byYear.map((y) => ({ label: `Year ${y.year}`, value: y.count }))
      ) || emptyMsg();
      document.getElementById('analyticsTopCourses').innerHTML = renderBars(
        courses.data.mostEnrolled.map((c) => ({ label: c.courseCode, value: c.enrolled }))
      ) || emptyMsg();
      document.getElementById('analyticsEnrollStatus').innerHTML = renderBars(
        enrollments.data.byStatus.map((s) => ({ label: s.status, value: s.count }))
      ) || emptyMsg();
    } catch (err) {
      toast('Analytics failed', err.message, 'error');
    }
  }
  function emptyMsg() { return `<div class="empty-state">No data yet</div>`; }

  // ---------- API Explorer ----------
  document.getElementById('explorerRun').addEventListener('click', async () => {
    const method = document.getElementById('explorerMethod').value;
    const endpoint = document.getElementById('explorerEndpoint').value.trim();
    const bodyRaw = document.getElementById('explorerBody').value.trim();
    let body;
    if (bodyRaw && method !== 'GET') {
      try { body = JSON.parse(bodyRaw); } catch { toast('Invalid JSON', 'Fix the request body and try again.', 'error'); return; }
    }
    const resultEl = document.getElementById('explorerResult');
    resultEl.style.display = 'block';
    document.getElementById('explorerStatus').textContent = '…';
    document.getElementById('explorerTime').textContent = '…';
    document.getElementById('explorerJson').textContent = 'Sending request…';
    const start = performance.now();
    try {
      const res = await api(endpoint, { method, body });
      const time = Math.round(performance.now() - start);
      document.getElementById('explorerStatus').textContent = `${res.__status} OK`;
      document.getElementById('explorerTime').textContent = `${time} ms`;
      document.getElementById('explorerJson').innerHTML = syntaxHighlight(res);
    } catch (err) {
      const time = Math.round(performance.now() - start);
      document.getElementById('explorerStatus').textContent = `${err.status || 'ERR'}`;
      document.getElementById('explorerTime').textContent = `${time} ms`;
      document.getElementById('explorerJson').innerHTML = syntaxHighlight(err.body || { error: err.message });
    }
  });

  function syntaxHighlight(obj) {
    const json = JSON.stringify(obj, null, 2);
    const escaped = escapeHtml(json);
    return escaped.replace(/("(\\u[a-zA-Z0-9]{4}|\\[^u]|[^\\"])*"(\s*:)?|\b(true|false)\b|\bnull\b|-?\d+(?:\.\d*)?(?:[eE][+-]?\d+)?)/g, (match) => {
      let cls = 'json-number';
      if (/^"/.test(match)) cls = /:$/.test(match) ? 'json-key' : 'json-string';
      else if (/true|false/.test(match)) cls = 'json-bool';
      else if (/null/.test(match)) cls = 'json-null';
      return `<span class="${cls}">${match}</span>`;
    });
  }

  // ---------- Modals ----------
  function openModal(id) { document.getElementById(id).classList.add('open'); }
  function closeModal(id) { document.getElementById(id).classList.remove('open'); }
  document.querySelectorAll('[data-close-modal]').forEach((btn) => {
    btn.addEventListener('click', () => closeModal(btn.dataset.closeModal));
  });
  document.querySelectorAll('.modal-overlay').forEach((ov) => {
    ov.addEventListener('click', (e) => { if (e.target === ov) closeModal(ov.id); });
  });

  let pendingDelete = null;
  function confirmDelete(type, id, message) {
    pendingDelete = { type, id };
    document.getElementById('confirmMessage').textContent = message;
    openModal('confirmModalOverlay');
  }
  document.getElementById('confirmDeleteBtn').addEventListener('click', async () => {
    if (!pendingDelete) return;
    const { type, id } = pendingDelete;
    const endpoints = { student: '/api/students/', course: '/api/courses/', enrollment: '/api/enrollments/' };
    try {
      await api(endpoints[type] + id, { method: 'DELETE' });
      toast('Deleted', `The ${type} was removed.`, 'success');
      closeModal('confirmModalOverlay');
      if (type === 'student') loadStudents();
      if (type === 'course') loadCourses();
      if (type === 'enrollment') loadEnrollments();
    } catch (err) {
      toast('Delete failed', err.message, 'error');
    }
    pendingDelete = null;
  });

  // ---------- Boot ----------
  if (STATE.token || (STATE.user && STATE.user.role === 'GUEST')) {
    enterApp();
  }
})();
