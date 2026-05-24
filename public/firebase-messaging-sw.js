importScripts('https://www.gstatic.com/firebasejs/10.7.0/firebase-app-compat.js');
importScripts('https://www.gstatic.com/firebasejs/10.7.0/firebase-messaging-compat.js');

firebase.initializeApp({
  apiKey: "AIzaSyB5JrJcHqGC--CqCNPGx7UH_qEHlVlZEos",
  authDomain: "pecuaria-danielfreire.firebaseapp.com",
  projectId: "pecuaria-danielfreire",
  storageBucket: "pecuaria-danielfreire.firebasestorage.app",
  messagingSenderId: "366825833262",
  appId: "1:366825833262:web:a5e0c5d249d133e1e0b0bf",
  measurementId: "G-W7GNTG0E76"
});

const messaging = firebase.messaging();

messaging.onBackgroundMessage((payload) => {
  const { title, body } = payload.notification;
  self.registration.showNotification(title, {
    body,
    icon: '/favicon.svg',
    badge: '/favicon.svg'
  });
});
