// ============================================
// toast.js — Notificaciones Bootstrap
// CABA GeoApp · DEN · GeoFly
// ============================================
import * as bootstrap from 'bootstrap';

const config = {
    success: { cls: 'toast-success', icon: '✅', title: 'Éxito' },
    error:   { cls: 'toast-error',   icon: '❌', title: 'Error' },
    warning: { cls: 'toast-warning', icon: '⚠️', title: 'Alerta' },
    info:    { cls: 'toast-info',    icon: 'ℹ️', title: 'Info' },
};

const createToast = (type, msg) => {
    const { cls, icon, title } = config[type] || config.info;
    const toastEl = document.querySelector('#myToast');

    // Limpiar clases anteriores
    Object.values(config).forEach(c => toastEl.classList.remove(c.cls));
    toastEl.classList.add(cls);

    toastEl.querySelector('.toast-icon').textContent = icon;
    toastEl.querySelector('.toast-title').textContent = title;
    toastEl.querySelector('.toast-body').textContent  = msg;

    const toast = new bootstrap.Toast(toastEl, { delay: 3500 });
    toastEl.addEventListener('hidden.bs.toast', () => {
        Object.values(config).forEach(c => toastEl.classList.remove(c.cls));
    }, { once: true });

    toast.show();
};

export const fireToast = {
    success: (msg) => createToast('success', msg),
    error:   (msg) => createToast('error',   msg),
    warning: (msg) => createToast('warning', msg),
    info:    (msg) => createToast('info',    msg),
};
