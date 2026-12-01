// Store links. The App Store id is filled in once the app is live.
window.HS_LINKS = {
  ios: 'https://apps.apple.com/app/human-score/id6841642332',
  android: 'https://play.google.com/store/apps/details?id=com.helleckes.humanscore'
};
document.querySelectorAll('[data-store]').forEach(function (a) {
  a.href = window.HS_LINKS[a.getAttribute('data-store')];
});
