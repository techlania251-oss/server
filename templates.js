const brand = process.env.BRAND_NAME || 'Techlania'
const site = process.env.SITE_URL || 'https://techlania.example'
const support = process.env.SUPPORT_EMAIL || 'support@techlania.example'
const primary = process.env.BRAND_PRIMARY || '#7C3AED'
const secondary = process.env.BRAND_SECONDARY || '#4F46E5'
const accent = process.env.ACCENT_COLOR || '#D10000'
const logo = process.env.BRAND_LOGO_URL || ''

function baseTemplate({ title, preheader, content, ctaText, ctaHref }) {
  const btn = ctaText && ctaHref ? `<table role="presentation" cellspacing="0" cellpadding="0" border="0" align="center" style="margin-top:24px"><tr><td style="border-radius:8px" bgcolor="${primary}"><a href="${ctaHref}" style="display:inline-block;padding:12px 20px;font-family:Arial,Helvetica,sans-serif;color:#ffffff;text-decoration:none;font-weight:bold" target="_blank">${ctaText}</a></td></tr></table>` : ''
  const brandBlock = logo
    ? `<table role="presentation" cellspacing="0" cellpadding="0" border="0" width="100%"><tr><td style="padding:8px 0"><img src="${logo}" alt="${brand}" style="height:32px;vertical-align:middle" /></td></tr></table>`
    : `<div style="font-family:Arial,Helvetica,sans-serif;color:#ffffff;font-size:18px;font-weight:800">${brand}</div>`
  return `<!doctype html><html><head><meta http-equiv="Content-Type" content="text/html; charset=UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1.0"><title>${title}</title><style>@media only screen and (max-width: 600px){ .container{width:100%!important} .px{padding-left:16px!important;padding-right:16px!important}}</style></head><body style="margin:0;background:#f5f7fb"><span style="display:none;color:transparent;visibility:hidden;opacity:0;height:0;width:0">${preheader || ''}</span><table role="presentation" class="container" cellspacing="0" cellpadding="0" border="0" width="100%" style="max-width:600px;margin:0 auto"><tr><td class="px" style="padding:24px"><table role="presentation" cellspacing="0" cellpadding="0" border="0" width="100%" style="background:#ffffff;border-radius:16px;overflow:hidden"><tr><td style="background:linear-gradient(90deg,${primary},${secondary});padding:20px 24px">${brandBlock}</td></tr><tr><td style="padding:24px" class="px"><div style="font-family:Arial,Helvetica,sans-serif;color:#111827;font-size:20px;font-weight:800;margin-bottom:8px">${title}</div><div style="font-family:Arial,Helvetica,sans-serif;color:#374151;font-size:14px;line-height:1.6">${content}</div>${btn}<div style="font-family:Arial,Helvetica,sans-serif;color:#6b7280;font-size:12px;line-height:1.6;margin-top:24px;border-top:1px solid #e5e7eb;padding-top:16px">Need help? Contact us at <a href="mailto:${support}" style="color:${primary};text-decoration:none">${support}</a> • <a href="${site}" style="color:${primary};text-decoration:none" target="_blank">${site}</a></div></td></tr></table><div style="text-align:center;font-family:Arial,Helvetica,sans-serif;color:#9CA3AF;font-size:11px;margin-top:12px">© ${new Date().getFullYear()} ${brand}. All rights reserved.</div></td></tr></table></body></html>`
}

export function welcomeTemplate({ name }) {
  const title = 'Welcome to ' + brand
  const pre = 'Your account has been created'
  const content = `Hi${name ? ` ${name}` : ''},<br/><br/>Thanks for signing up. We’re excited to have you on board.<br/>Explore products, track orders, and manage your profile.`
  return baseTemplate({ title, preheader: pre, content, ctaText: 'Visit Store', ctaHref: site })
}

export function loginTemplate({ name }) {
  const title = 'Login Confirmation'
  const pre = 'You have logged in successfully'
  const content = `Hello${name ? ` ${name}` : ''},<br/><br/>You have successfully logged in. If this wasn’t you, please reset your password and contact support.`
  return baseTemplate({ title, preheader: pre, content, ctaText: 'Go to Dashboard', ctaHref: site })
}

export function orderTemplate({ name, orderNo, total, items, status, currency }) {
  const cur = (currency || 'PKR').toUpperCase()
  const symbol = cur === 'PKR' ? '₨' : cur === 'USD' ? '$' : cur
  const title = status ? `Order ${status} #${orderNo}` : `Order Confirmation #${orderNo}`
  const pre = `Your order ${orderNo} is now ${status || 'received'}`

  const rows = (Array.isArray(items) ? items : []).map(i => {
    const lineTotal = Number((Number(i.price || 0) * Number(i.quantity || 0))).toFixed(2)
    return `<tr><td style="padding:8px 0;border-bottom:1px solid #e5e7eb"><div style="font-family:Arial,Helvetica,sans-serif;color:#111827;font-size:14px">${i.title} × ${i.quantity}</div></td><td style="padding:8px 0;border-bottom:1px solid #e5e7eb;text-align:right"><div style="font-family:Arial,Helvetica,sans-serif;color:#111827;font-size:14px">${symbol}${lineTotal}</div></td></tr>`
  }).join('')
  const table = `<table role="presentation" cellspacing="0" cellpadding="0" border="0" width="100%" style="margin-top:12px">${rows}</table>`

  let statusMessage = ''
  if (status) {
    const s = String(status).toLowerCase()
    if (s === 'shipped') {
      statusMessage = 'Good news — your order has been shipped. You will receive tracking details shortly.'
    } else if (s === 'delivered') {
      statusMessage = 'Your order has been delivered. We hope you enjoy your purchase! Contact support if there are any issues.'
    } else if (s === 'cancelled' || s === 'canceled') {
      statusMessage = 'This order has been cancelled. If you paid, a refund will be processed according to our refund policy.'
    } else {
      statusMessage = `Order status updated to: ${status}.`
    }
  }

  const content = `Hello${name ? ` ${name}` : ''},<br/><br/>${statusMessage || 'Thank you! We have received your order.'}<br/>${table}<div style="margin-top:12px;font-family:Arial,Helvetica,sans-serif;color:#111827;font-size:16px;font-weight:800">Total: ${symbol}${Number(total || 0).toFixed(2)}</div>`
  return baseTemplate({ title, preheader: pre, content, ctaText: 'View Order', ctaHref: site + '/orders' })
}
