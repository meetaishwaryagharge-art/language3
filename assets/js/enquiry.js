/* Saves website enquiries to Firestore. If Firebase is not set up or cannot be
   reached, the visitor's email app opens with the enquiry instead. */
(() => {
  const EMAIL = 'Shrutimarathe19@gmail.com'; // fallback address

  function mail(data) {
    const body = Object.entries(data).map(([k, v]) => k + ': ' + v).join('\n');
    location.href = 'mailto:' + EMAIL + '?subject=' + encodeURIComponent('Free trial enquiry') + '&body=' + encodeURIComponent(body);
    return 'Your email app should open with the enquiry. Press send there to complete it.';
  }

  async function save(data) {
    const sdk = window.FIREBASE_SDK;
    const { initializeApp, getApps } = await import(sdk + 'firebase-app.js');
    const fs = await import(sdk + 'firebase-firestore.js');
    const app = getApps()[0] || initializeApp(window.FIREBASE_CONFIG);
    const clip = (v, n) => String(v || '').trim().slice(0, n);
    await fs.addDoc(fs.collection(fs.getFirestore(app), 'enquiries'), {
      name: clip(data.Name, 100),
      phone: clip(data.Phone, 20),
      email: clip(data.Email, 150),
      language: clip(data.Language, 30),
      trialType: clip(data['Trial Type'], 30),
      learner: clip(data.Learner, 80),
      message: clip(data.Message, 2000),
      source: clip(location.pathname.split('/').pop() || 'index.html', 100),
      status: 'New',
      createdAt: fs.serverTimestamp()
    });
  }

  /* Used by the trial popup and the contact page form. Returns the text to show. */
  window.sendEnquiry = async form => {
    const data = Object.fromEntries(new FormData(form));
    if (!window.firebaseReady || !window.firebaseReady()) return mail(data);
    const btn = form.querySelector('[type=submit]');
    btn.disabled = true;
    try {
      await Promise.race([save(data), new Promise((_, no) => setTimeout(() => no(new Error('timeout')), 8000))]);
      form.reset();
      return 'Thank you! Your enquiry has been received. We will contact you soon.';
    } catch (err) {
      console.error(err);
      return mail(data);
    } finally {
      btn.disabled = false;
    }
  };
})();
