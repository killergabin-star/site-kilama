/* Keep the table of contents available without occupying the first mobile screen. */
(() => {
  const toc = document.querySelector('.pub-toc');
  if (!toc) return;
  const wide = window.matchMedia('(min-width: 901px)');
  let userChoice = false;
  toc.querySelector('summary').addEventListener('click', () => { userChoice = true; });
  const adapt = () => { if (!userChoice) toc.open = wide.matches; };
  adapt();
  wide.addEventListener('change', adapt);
})();
