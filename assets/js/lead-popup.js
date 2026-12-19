/* Lead pop-up: copied unchanged from assets/js/main.js so the Google Apps Script backend and email alerts keep working. */
// Lead Generation Modal & Webhook Integration
    (function () {
      // ── REPLACE THIS WITH YOUR GOOGLE APPS SCRIPT WEB APP URL ──
      const SHEET_URL = 'https://script.google.com/macros/s/AKfycbwmWJ3MH8VpJIDgmc5KMb_L3AsFM4LHkR2ixRvzaVx_gs3YKN-TQWmadYfpIPIPHB_-/exec';

      const overlay = document.getElementById('tw-popup-overlay');
      const closeBtn = document.getElementById('tw-popup-close');
      const submitBtn = document.getElementById('tw-popup-submit');
      const form = document.getElementById('tw-popup-form');
      const successBox = document.getElementById('tw-popup-success');

      const nameEl   = document.getElementById('tw-name');
      const emailEl  = document.getElementById('tw-email');
      const phoneEl  = document.getElementById('tw-phone');
      const marketEl = document.getElementById('tw-market');
      const nameErr   = document.getElementById('tw-name-err');
      const emailErr  = document.getElementById('tw-email-err');
      const phoneErr  = document.getElementById('tw-phone-err');
      const marketErr = document.getElementById('tw-market-err');

      // Show popup after 4 seconds (only once per session)
      if (!sessionStorage.getItem('tw_popup_seen')) {
        setTimeout(() => overlay.classList.add('active'), 4000);
      }

      function closePopup() {
        overlay.classList.remove('active');
        sessionStorage.setItem('tw_popup_seen', '1');
      }

      closeBtn.addEventListener('click', closePopup);
      overlay.addEventListener('click', (e) => { if (e.target === overlay) closePopup(); });
      document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closePopup(); });

      // Only allow digits in phone field
      phoneEl.addEventListener('input', () => {
        phoneEl.value = phoneEl.value.replace(/\D/g, '').slice(0, 10);
      });

      function validate() {
        let ok = true;
        const emailRx = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        const phoneRx = /^[6-9]\d{9}$/;

        [nameEl, nameErr].forEach(el => el.classList.remove('error', 'visible'));
        [emailEl, emailErr].forEach(el => el.classList.remove('error', 'visible'));
        [phoneEl, phoneErr].forEach(el => el.classList.remove('error', 'visible'));
        [marketEl, marketErr].forEach(el => el.classList.remove('error', 'visible'));

        if (!nameEl.value.trim()) {
          nameEl.classList.add('error'); nameErr.classList.add('visible'); ok = false;
        }
        if (!emailRx.test(emailEl.value.trim())) {
          emailEl.classList.add('error'); emailErr.classList.add('visible'); ok = false;
        }
        if (!phoneRx.test(phoneEl.value.trim())) {
          phoneEl.classList.add('error'); phoneErr.classList.add('visible'); ok = false;
        }
        if (!marketEl.value) {
          marketEl.classList.add('error'); marketErr.classList.add('visible'); ok = false;
        }
        return ok;
      }

      submitBtn.addEventListener('click', async () => {
        if (!validate()) return;
        submitBtn.disabled = true;
        submitBtn.textContent = 'Submitting…';

        const payload = {
          name: nameEl.value.trim(),
          email: emailEl.value.trim(),
          phone: phoneEl.value.trim(),
          market: marketEl.value
        };

        try {
          const formData = new FormData();
          formData.append('token', 'tw_secret_2024_xyz');
          formData.append('name', payload.name);
          formData.append('email', payload.email);
          formData.append('phone', payload.phone);
          formData.append('market', payload.market);
          await fetch(SHEET_URL, {
            method: 'POST',
            body: formData,
            mode: 'no-cors'
          });
        } catch (_) { /* no-cors won't throw, network errors are silent */ }

        if (typeof gtag === 'function') { gtag('event', 'generate_lead', { event_category: 'engagement', event_label: payload.market }); }
        form.style.display = 'none';
        successBox.style.display = 'block';
        sessionStorage.setItem('tw_popup_seen', '1');
        setTimeout(closePopup, 3500);
      });
    })();
