const button = document.querySelector('.menu');
const navigation = document.querySelector('#navigation');

if (button && navigation) {
  button.hidden = false;
  const mobile = window.matchMedia('(max-width: 800px)');
  const reset = () => {
    button.setAttribute('aria-expanded', 'false');
    navigation.dataset.collapsed = String(mobile.matches);
  };
  mobile.addEventListener('change', reset);
  reset();
  button.addEventListener('click', () => {
    const open = button.getAttribute('aria-expanded') !== 'true';
    button.setAttribute('aria-expanded', String(open));
    navigation.dataset.collapsed = String(!open);
  });
}
