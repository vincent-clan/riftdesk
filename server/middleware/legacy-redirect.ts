export default defineEventHandler((event) => {
  const url = getRequestURL(event)
  if (url.pathname === '/vnc.html' || url.pathname === '/vnc_lite.html') {
    return sendRedirect(event, `/console${url.search}`, 302)
  }
})
