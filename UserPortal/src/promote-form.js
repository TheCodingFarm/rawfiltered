import './company-shell.js';

const form = document.getElementById('promote-form');
const phoneInput = document.getElementById('phone');
const whatsappInput = document.getElementById('whatsapp');
const sameCheckbox = document.getElementById('whatsapp-same');

function syncWhatsappFromPhone() {
  if (sameCheckbox?.checked) {
    whatsappInput.value = phoneInput.value;
    whatsappInput.readOnly = true;
  } else {
    whatsappInput.readOnly = false;
  }
}

phoneInput?.addEventListener('input', syncWhatsappFromPhone);
sameCheckbox?.addEventListener('change', syncWhatsappFromPhone);

form?.addEventListener('submit', async (e) => {
  e.preventDefault();
  const status = document.getElementById('form-status');
  const placement = form.placement.value;
  const payload = {
    placement,
    headline: form.headline.value.trim(),
    summary: form.summary.value.trim(),
    phone: form.phone.value.trim(),
    whatsappSameAsPhone: Boolean(sameCheckbox?.checked),
    whatsapp: sameCheckbox?.checked ? form.phone.value.trim() : form.whatsapp.value.trim(),
    bidInr: Number(form.bid.value),
    createdAt: new Date().toISOString(),
    status: 'pending',
  };

  try {
    const { firebaseConfig } = await import('./firebase/config.js');
    if (!firebaseConfig?.databaseURL || firebaseConfig.apiKey?.startsWith('YOUR_')) {
      status.textContent =
        'Request captured locally. Configure Firebase in src/firebase/config.js to sync bids to the cloud.';
      console.info('Hero placement request', payload);
      return;
    }

    const { initializeApp } = await import('https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js');
    const { getDatabase, ref, push, set } = await import(
      'https://www.gstatic.com/firebasejs/10.14.1/firebase-database.js'
    );

    const app = initializeApp(firebaseConfig);
    const db = getDatabase(app);
    const newRef = push(ref(db, 'heroPlacementRequests'));
    await set(newRef, payload);
    status.textContent = 'Thank you — your placement request was submitted. Our team will contact you shortly.';
    form.reset();
    syncWhatsappFromPhone();
  } catch (err) {
    status.textContent = 'Could not submit right now. Please try again or email techentgroup@gmail.com (subject: RawFiltered Advertising).';
    console.error(err);
  }
});