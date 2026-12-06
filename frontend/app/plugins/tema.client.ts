export default defineNuxtPlugin(() => {
  if (localStorage.getItem('tema') === 'escuro') {
    document.documentElement.classList.add('app-dark');
  }
});