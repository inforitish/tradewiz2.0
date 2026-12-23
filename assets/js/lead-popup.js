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

        // One last step: the lead sends us the same details on WhatsApp, from their own number.
        // A lead that arrives by email AND on WhatsApp is a verified, priority lead.
        const waText = 'Hi TradeWiz, I\'m interested in joining the ' + payload.market + ' Club and would like a quick call to know more.\n\n' +
          'Name: ' + payload.name + '\nPhone: ' + payload.phone + '\nEmail: ' + payload.email;
        const waUrl = 'https://wa.me/917011957726?text=' + encodeURIComponent(waText);
        successBox.innerHTML =
          '<div class="success-icon">🎉</div>' +
          '<h3>You\'re on the list!</h3>' +
          '<p>One last step: send us your details on WhatsApp so our team can reach you first.</p>' +
          '<a id="tw-wa-verify" class="tw-wa-btn" href="' + waUrl + '" target="_blank" rel="noopener">' +
          '<svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.8 11.9 11.9 0 0 0 4.6 4c1.7.7 2.4.8 3.2.7.5-.1 1.5-.6 1.8-1.2.2-.6.2-1.1.1-1.2 0-.1-.2-.2-.4-.3Z"/></svg>' +
          'Send on WhatsApp</a>' +
          '<p class="tw-wa-note">Opens WhatsApp with your details filled in. Just tap Send.</p>';
        successBox.style.display = 'block';
        sessionStorage.setItem('tw_popup_seen', '1');
        document.getElementById('tw-wa-verify').addEventListener('click', () => {
          if (typeof gtag === 'function') { gtag('event', 'whatsapp_verify_click', { event_category: 'engagement', event_label: payload.market }); }
          setTimeout(closePopup, 1500);
        });
      });
    })();
