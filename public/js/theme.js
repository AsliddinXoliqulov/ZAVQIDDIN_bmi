;(function () {
  const root = document.documentElement
  const btn = document.getElementById('themeToggle')
  const icon = document.getElementById('themeIcon')
  const stored = localStorage.getItem('theme')
  const prefersDark =
    window.matchMedia &&
    window.matchMedia('(prefers-color-scheme: dark)').matches
  const initial = stored || (prefersDark ? 'dark' : 'light')

  root.setAttribute('data-bs-theme', initial)
  if (icon) updateIcon(initial)

  if (!btn || !icon) return

  btn.addEventListener('click', () => {
    const next =
      root.getAttribute('data-bs-theme') === 'dark' ? 'light' : 'dark'
    root.setAttribute('data-bs-theme', next)
    localStorage.setItem('theme', next)
    updateIcon(next)
  })

  function updateIcon(theme) {
    if (!icon) return
    icon.className =
      theme === 'dark' ? 'bi bi-brightness-high' : 'bi bi-moon-stars'
  }
})()
