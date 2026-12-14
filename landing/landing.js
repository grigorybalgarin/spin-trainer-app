'use strict'

const params = new URLSearchParams(location.search)
const requested = params.get('lang')
const locale = Object.hasOwn(landingConfig.locales, requested) && landingConfig.locales[requested] ? requested : 'ru'
const strings = { ...landingConfig.locales.ru, ...landingConfig.locales[locale] }
document.documentElement.lang = locale
document.title = strings.documentTitle
document.querySelector('nav').ariaLabel = strings.nav

for (const node of document.querySelectorAll('[data-t]')) {
  if (strings[node.dataset.t]) node.textContent = strings[node.dataset.t]
}
for (const node of document.querySelectorAll('[data-alt]')) {
  if (strings[node.dataset.alt]) node.alt = strings[node.dataset.alt]
}
for (const close of document.querySelectorAll('.close')) close.ariaLabel = strings.close

document.querySelector('#price').textContent = '≈ ' + new Intl.NumberFormat(locale, {
  style: 'currency', currency: 'USD', currencyDisplay: 'narrowSymbol', maximumFractionDigits: 2, minimumFractionDigits: 0,
}).format(landingConfig.monthlyUSD)
const [minDays, maxDays = minDays] = landingConfig.trialDays
const days = new Intl.NumberFormat(locale, { style: 'unit', unit: 'day', unitDisplay: 'long' })
let duration = days.format(maxDays)
if (minDays !== maxDays) {
  duration = typeof days.formatRange === 'function'
    ? days.formatRange(minDays, maxDays)
    : new Intl.NumberFormat(locale).format(minDays) + '–' + duration
}
document.querySelector('#trial').textContent = strings.trial.replace('{days}', duration)

if ((params.get('hero') || landingConfig.defaultHero) === 'table') {
  document.querySelector('[data-t="title"]').textContent = strings.tableTitle
  document.querySelector('[data-t="subtitle"]').textContent = strings.tableSubtitle
  document.querySelector('.lead').textContent = strings.tableLead
}

const themeButton = document.querySelector('#theme')
const systemDark = matchMedia('(prefers-color-scheme: dark)')
const previewImages = Array.from(document.querySelectorAll('[data-light-src]'), image => {
  const attribute = image.tagName === 'SOURCE' ? 'srcset' : 'src'
  return { image, attribute, darkSrc: image.getAttribute(attribute), lightSrc: image.dataset.lightSrc }
})
themeButton.title = themeButton.ariaLabel = strings.theme
function applyTheme(dark) {
  document.documentElement.dataset.theme = dark ? 'dark' : 'light'
  themeButton.setAttribute('aria-pressed', String(dark))
  for (const { image, attribute, darkSrc, lightSrc } of previewImages) {
    const src = dark ? darkSrc : lightSrc
    image.setAttribute(attribute, src)
    const link = image.closest('.thumb')
    if (link) link.setAttribute('href', src)
  }
}
const followSystem = () => applyTheme(systemDark.matches)
followSystem()
systemDark.addEventListener('change', followSystem)
themeButton.addEventListener('click', () => {
  systemDark.removeEventListener('change', followSystem)
  applyTheme(themeButton.getAttribute('aria-pressed') !== 'true')
})

if (location.protocol === 'file:') {
  document.querySelector('#open-trainer').href = 'https://grigorybalgarin.github.io/spin-trainer-app/'
  for (const link of document.querySelectorAll('.feature-link')) {
    const target = new URL(document.querySelector('#open-trainer').href)
    if (link.dataset.view !== 'trainer') target.searchParams.set('view', link.dataset.view)
    link.href = target.href
  }
  const buy = document.querySelector('#buy')
  const checkout = document.querySelector('#checkout')
  buy.setAttribute('aria-haspopup', 'dialog')
  buy.addEventListener('click', event => {
    event.preventDefault()
    checkout.showModal()
  })
}

if (landingConfig.supportUrl) {
  const contact = document.querySelector('#support-contact')
  contact.href = landingConfig.supportUrl
  contact.hidden = false
  document.querySelector('[data-t="supportDesc"]').textContent = strings.supportAvailable
}

const viewer = document.querySelector('#viewer')
for (const link of document.querySelectorAll('.thumb')) {
  link.setAttribute('aria-haspopup', 'dialog')
  link.addEventListener('click', event => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
    event.preventDefault()
    const title = link.closest('article').querySelector('h3').textContent
    document.querySelector('#viewer-title').textContent = title
    const image = document.querySelector('#large-preview')
    image.src = link.href
    image.alt = link.querySelector('img').alt
    viewer.showModal()
  })
}
