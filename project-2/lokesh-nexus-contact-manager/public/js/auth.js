/**
 * Handles the login/register page: theme, form validation, submission.
 */
(function () {
  const themeStored = localStorage.getItem('nexus_theme') || 'dark';
  document.documentElement.setAttribute('data-theme', themeStored);

  const form = document.getElementById('auth-form');
  const errorBanner = document.getElementById('auth-error-banner');
  const submitBtn = document.getElementById('auth-submit-btn');
  const mode = form?.dataset.mode; // 'login' | 'register'

  if (NexusAPI.isAuthenticated() && form) {
    window.location.href = '/dashboard.html';
  }

  const showFieldError = (input, message) => {
    const group = input.closest('.field-group');
    if (!group) return;
    group.classList.add('has-error');
    const errEl = group.querySelector('.field-error');
    if (errEl) errEl.textContent = message;
  };

  const clearFieldErrors = () => {
    document.querySelectorAll('.field-group').forEach((g) => g.classList.remove('has-error'));
  };

  const setBanner = (message) => {
    if (!errorBanner) return;
    if (!message) {
      errorBanner.style.display = 'none';
      errorBanner.textContent = '';
      return;
    }
    errorBanner.textContent = message;
    errorBanner.style.display = 'block';
  };

  if (form) {
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      clearFieldErrors();
      setBanner('');

      const formData = new FormData(form);
      const payload = Object.fromEntries(formData.entries());

      submitBtn.disabled = true;
      submitBtn.textContent = mode === 'register' ? 'Creating account…' : 'Signing in…';

      try {
        const result = mode === 'register' ? await NexusAPI.register(payload) : await NexusAPI.login(payload);
        NexusAPI.setToken(result.data.token);
        window.location.href = '/dashboard.html';
      } catch (err) {
        if (Array.isArray(err.errors)) {
          err.errors.forEach((fieldErr) => {
            const input = form.querySelector(`[name="${fieldErr.field}"]`);
            if (input) showFieldError(input, fieldErr.message);
          });
          setBanner('Please fix the highlighted fields.');
        } else {
          setBanner(err.message || 'Something went wrong. Please try again.');
        }
      } finally {
        submitBtn.disabled = false;
        submitBtn.textContent = mode === 'register' ? 'Create account' : 'Sign in';
      }
    });
  }

  const quickFillBtn = document.getElementById('demo-fill-btn');
  if (quickFillBtn) {
    quickFillBtn.addEventListener('click', () => {
      form.querySelector('[name="email"]').value = 'demo@lokeshb.dev';
      form.querySelector('[name="password"]').value = 'DemoPass123';
    });
  }
})();
