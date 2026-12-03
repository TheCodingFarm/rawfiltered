import './company-shell.js';

const statusEl = document.getElementById('membership-status');
const paySection = document.getElementById('membership-pay');

async function getFirebaseAuth() {
  const { firebaseConfig } = await import('./firebase/config.js');
  if (!firebaseConfig?.apiKey || firebaseConfig.apiKey.startsWith('YOUR_')) {
    return null;
  }
  const { initializeApp } = await import('https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js');
  const { getAuth, signInWithEmailAndPassword, createUserWithEmailAndPassword, onAuthStateChanged } =
    await import('https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js');

  const app = initializeApp(firebaseConfig);
  const auth = getAuth(app);
  return { auth, signInWithEmailAndPassword, createUserWithEmailAndPassword, onAuthStateChanged };
}

function loadRazorpay() {
  return new Promise((resolve) => {
    if (window.Razorpay) {
      resolve(window.Razorpay);
      return;
    }
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.onload = () => resolve(window.Razorpay);
    document.head.appendChild(script);
  });
}

document.getElementById('member-signin')?.addEventListener('click', async () => {
  const email = document.getElementById('member-email').value;
  const password = document.getElementById('member-password').value;
  const fb = await getFirebaseAuth();
  if (!fb) {
    statusEl.textContent = 'Configure Firebase Auth in src/firebase/config.js to enable sign-in.';
    return;
  }
  try {
    await fb.signInWithEmailAndPassword(fb.auth, email, password);
    statusEl.textContent = 'Signed in. Complete payment to unlock exclusive interviews.';
    paySection.hidden = false;
  } catch {
    statusEl.textContent = 'Sign-in failed. Check credentials or create an account.';
  }
});

document.getElementById('member-signup')?.addEventListener('click', async () => {
  const email = document.getElementById('member-email').value;
  const password = document.getElementById('member-password').value;
  const fb = await getFirebaseAuth();
  if (!fb) {
    statusEl.textContent = 'Configure Firebase Auth in src/firebase/config.js to enable registration.';
    return;
  }
  try {
    await fb.createUserWithEmailAndPassword(fb.auth, email, password);
    statusEl.textContent = 'Account created. Proceed to payment.';
    paySection.hidden = false;
  } catch {
    statusEl.textContent = 'Could not create account. Use a stronger password or different email.';
  }
});

document.getElementById('member-pay')?.addEventListener('click', async () => {
  const { razorpayKeyId } = await import('./firebase/config.js');
  if (!razorpayKeyId || razorpayKeyId.startsWith('rzp_test_X')) {
    statusEl.textContent = 'Set razorpayKeyId in Firebase config. Payment UI is ready to wire to your backend order API.';
    return;
  }

  const Razorpay = await loadRazorpay();
  const rzp = new Razorpay({
    key: razorpayKeyId,
    amount: 49900,
    currency: 'INR',
    name: 'Raw Filtered Membership',
    description: 'Exclusive interviews & recordings',
    handler() {
      statusEl.textContent = 'Payment received — sync membership flag to Firebase Database from your verification webhook.';
    },
  });
  rzp.open();
});