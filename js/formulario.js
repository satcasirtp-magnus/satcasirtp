(() => {
  const form = document.getElementById('join-form');
  const dni = document.getElementById('dni');
  const phone = document.getElementById('telefono');
  const status = document.getElementById('send-status');
  const success = document.getElementById('success-toast');
  const submitButton = document.getElementById('submit-afiliacion');

      dni.addEventListener('input', () => {
        dni.value = dni.value.replace(/\D/g, '').slice(0, 8);
        document.getElementById('dni-error').hidden = dni.value.length === 0 || /^\d{8}$/.test(dni.value);
      });
      phone.addEventListener('input', () => {
        const length = phone.value.replace(/\D/g, '').length;
        document.getElementById('telefono-error').hidden = phone.value.length === 0 || (length >= 9 && length <= 15);
      });

      form.addEventListener('submit', async event => {
        event.preventDefault();
        const digits = phone.value.replace(/\D/g, '');
        dni.setCustomValidity(/^\d{8}$/.test(dni.value) ? '' : 'El DNI debe tener exactamente 8 dígitos.');
        phone.setCustomValidity(digits.length >= 9 && digits.length <= 15 ? '' : 'El teléfono debe tener entre 9 y 15 dígitos.');
        if (!form.reportValidity()) return;

        const payload = Object.fromEntries(new FormData(form).entries());
        submitButton.disabled = true;
        submitButton.textContent = 'Enviando…';
        status.textContent = 'Enviando tu solicitud de forma segura…';
        status.hidden = false;
        success.hidden = true;
        try {
          const response = await fetch('enviar-afiliacion.php', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
            body: JSON.stringify(payload)
          });
          const result = await response.json();
          if (!response.ok || !result.ok) throw new Error(result.message || 'No fue posible enviar la solicitud.');
          form.reset();
          status.hidden = true;
          success.hidden = false;
        } catch (error) {
          status.textContent = error.message || 'No fue posible enviar la solicitud. Inténtalo más tarde o escríbenos a satcasirtp@gmail.com.';
          status.hidden = false;
        } finally {
          submitButton.disabled = false;
          submitButton.innerHTML = 'Enviar solicitud <span aria-hidden="true">↗</span>';
        }
      });

})();
