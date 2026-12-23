/**
 * NovaAdmin Core UI Controller
 * Handles theme state, RTL/LTR layout direction, sidebar drawer, and table filtering.
 */

'use strict';

(function () {
  const root = document.documentElement;

  /* Theme Persistence */
  const themeBtn = document.getElementById('themeToggle');
  const storedTheme = localStorage.getItem('na_theme') || 'dark';

  const applyTheme = (theme) => {
    root.setAttribute('data-theme', theme);
    localStorage.setItem('na_theme', theme);
    if (!themeBtn) return;
    const icon = themeBtn.querySelector('i');
    if (icon) {
      icon.className = theme === 'dark' ? 'fa-solid fa-sun' : 'fa-solid fa-moon';
    }
  };

  applyTheme(storedTheme);

  if (themeBtn) {
    themeBtn.addEventListener('click', () => {
      const nextTheme = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      applyTheme(nextTheme);
    });
  }

  /* Direction & Locale Switcher */
  const langBtn = document.getElementById('langToggle');
  const langText = document.getElementById('langLabel');

  if (langBtn) {
    langBtn.addEventListener('click', () => {
      const isRtl = root.getAttribute('dir') === 'rtl';
      const dir = isRtl ? 'ltr' : 'rtl';
      const locale = isRtl ? 'en' : 'ar';

      root.setAttribute('dir', dir);
      root.setAttribute('lang', locale);

      if (langText) {
        langText.textContent = isRtl ? 'العربية (RTL)' : 'English (LTR)';
      }

      document.querySelectorAll('[data-en][data-ar]').forEach((node) => {
        node.textContent = node.getAttribute(`data-${locale}`);
      });
    });
  }

  /* Sidebar State & Responsive Drawer */
  const sidebarBtn = document.getElementById('sidebarToggle');
  const sidebar = document.getElementById('appSidebar');
  const mainWrapper = document.getElementById('appMain');
  const backdrop = document.getElementById('sidebarBackdrop');

  if (sidebarBtn && sidebar) {
    sidebarBtn.addEventListener('click', () => {
      if (window.innerWidth < 992) {
        sidebar.classList.toggle('mobile-open');
        if (backdrop) backdrop.classList.toggle('show');
      } else {
        sidebar.classList.toggle('collapsed');
        if (mainWrapper) mainWrapper.classList.toggle('expanded');
      }
    });
  }

  if (backdrop && sidebar) {
    backdrop.addEventListener('click', () => {
      sidebar.classList.remove('mobile-open');
      backdrop.classList.remove('show');
    });
  }

  /* Toast Notification Dispatcher */
  window.notifyToast = (enText, arText) => {
    let stack = document.querySelector('.toast-container-pro');
    if (!stack) {
      stack = document.createElement('div');
      stack.className = 'toast-container-pro';
      document.body.appendChild(stack);
    }

    const isRtl = root.getAttribute('dir') === 'rtl';
    const item = document.createElement('div');
    item.className = 'toast-pro';
    item.innerHTML = `<i class="fa-solid fa-circle-check text-accent fs-5"></i><span>${isRtl ? arText : enText}</span>`;
    stack.appendChild(item);

    setTimeout(() => {
      item.style.opacity = '0';
      item.style.transition = 'opacity 0.25s ease';
      setTimeout(() => item.remove(), 250);
    }, 3000);
  };

  /* Data Table Filtering & Modal Confirmation */
  const searchField = document.getElementById('tableSearchInput');
  const filterTabs = document.querySelectorAll('.filter-pill');
  const rows = document.querySelectorAll('#recordsTableBody tr');
  const emptyNotice = document.getElementById('emptySearchAlert');
  const counterBadge = document.getElementById('recordCount');
  let currentStatus = 'all';
  let targetRow = null;

  const runTableFilter = () => {
    if (!rows.length) return;
    const term = searchField ? searchField.value.toLowerCase().trim() : '';
    let visible = 0;

    rows.forEach((tr) => {
      if (tr.dataset.deleted === 'true') return;
      const contentMatch = tr.textContent.toLowerCase().includes(term);
      const statusMatch = currentStatus === 'all' || tr.dataset.status === currentStatus;

      if (contentMatch && statusMatch) {
        tr.style.display = '';
        visible++;
      } else {
        tr.style.display = 'none';
      }
    });

    if (counterBadge) counterBadge.textContent = `Total: ${visible}`;
    if (emptyNotice) emptyNotice.classList.toggle('d-none', visible > 0);
  };

  if (searchField) {
    searchField.addEventListener('input', runTableFilter);
  }

  filterTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      filterTabs.forEach((t) => t.classList.remove('active'));
      tab.classList.add('active');
      currentStatus = tab.dataset.filter || 'all';
      runTableFilter();
    });
  });

  const modalNode = document.getElementById('deleteConfirmModal');
  const confirmBtn = document.getElementById('confirmDeleteAction');
  const deleteModal = modalNode && typeof bootstrap !== 'undefined' ? new bootstrap.Modal(modalNode) : null;

  document.querySelectorAll('.btn-delete-row').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      targetRow = e.currentTarget.closest('tr');
      if (deleteModal) deleteModal.show();
    });
  });

  if (confirmBtn) {
    confirmBtn.addEventListener('click', () => {
      if (targetRow) {
        targetRow.dataset.deleted = 'true';
        targetRow.style.display = 'none';
        targetRow = null;
        runTableFilter();
        window.notifyToast('Record deleted successfully.', 'تم حذف السجل بنجاح.');
      }
      if (deleteModal) deleteModal.hide();
    });
  }

  /* Form Submission Feedback */
  const entryForm = document.getElementById('recordForm');
  if (entryForm) {
    entryForm.addEventListener('submit', (e) => {
      e.preventDefault();
      window.notifyToast('Record saved successfully.', 'تم حفظ السجل بنجاح.');
    });
  }

  /* Auth Portal Switcher & Password Visibility */
  const roleButtons = document.querySelectorAll('.role-tab');
  const emailInput = document.getElementById('loginEmail');
  const portalHint = document.getElementById('roleHint');
  const passToggle = document.getElementById('togglePasswordBtn');
  const passInput = document.getElementById('loginPassword');

  roleButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      roleButtons.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');

      const role = btn.dataset.role;
      const isRtl = root.getAttribute('dir') === 'rtl';

      if (emailInput) {
        emailInput.value = role === 'admin' ? 'admin@novaadmin.io' : 'client@enterprise.io';
      }
      if (portalHint) {
        portalHint.dataset.en = role === 'admin' ? 'Admin Portal' : 'Client Portal';
        portalHint.dataset.ar = role === 'admin' ? 'بوابة الإدارة' : 'بوابة المنشآت';
        portalHint.textContent = isRtl ? portalHint.dataset.ar : portalHint.dataset.en;
      }
    });
  });

  if (passToggle && passInput) {
    passToggle.addEventListener('click', () => {
      const hidden = passInput.type === 'password';
      passInput.type = hidden ? 'text' : 'password';
      const icon = passToggle.querySelector('i');
      if (icon) {
        icon.classList.toggle('fa-eye');
        icon.classList.toggle('fa-eye-slash');
      }
    });
  }
    /* Notifications Mark All Read */
  const markReadBtn = document.getElementById('markAllReadBtn');
  const notiBadge = document.getElementById('notiBadgeCount');

  if (markReadBtn) {
    markReadBtn.addEventListener('click', () => {
      document.querySelectorAll('.na-noti-item.unread').forEach((item) => {
        item.classList.remove('unread');
      });
      if (notiBadge) notiBadge.classList.add('d-none');
      window.notifyToast('All notifications marked as read.', 'تم تحديد جميع الإشعارات كمقروءة.');
    });
  }
 /* Live Accent Color Customizer */
  document.querySelectorAll('.color-swatch').forEach((swatch) => {
    swatch.addEventListener('click', () => {
      root.style.setProperty('--accent-color', swatch.dataset.accent);
      root.style.setProperty('--accent-dark', swatch.dataset.dark);
    });
  });
   const savedAccent = localStorage.getItem('na_accent');
  const savedDark = localStorage.getItem('na_accent_dark');

  if (savedAccent && savedDark) {
    root.style.setProperty('--accent-color', savedAccent);
    root.style.setProperty('--accent-dark', savedDark);
  }

  document.querySelectorAll('.color-swatch').forEach((swatch) => {
    swatch.addEventListener('click', () => {
      const accent = swatch.dataset.accent;
      const dark = swatch.dataset.dark;
      root.style.setProperty('--accent-color', accent);
      root.style.setProperty('--accent-dark', dark);
      localStorage.setItem('na_accent', accent);
      localStorage.setItem('na_accent_dark', dark);
      window.notifyToast('Theme accent color updated.', 'تم تحديث لون الواجهة بنجاح.');
    });
  });
})();