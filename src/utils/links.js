// Open a contact link (mailto, http, or file download)
export function openLink({ href, download }) {
  const a = document.createElement('a')
  a.href = href
  if (download) a.download = ''
  else if (href.startsWith('http')) {
    a.target = '_blank'
    a.rel = 'noopener noreferrer'
  }
  document.body.appendChild(a)
  a.click()
  a.remove()
}
