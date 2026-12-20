const $ = s => document.querySelector(s)
const nav = $('#nav'), menu = $('.menu'), language = $('.language'), copy = $('#copy')
const links = Array.from(nav.querySelectorAll('a'))
const sections = links.filter(a => a.getAttribute('href').startsWith('#'))
const pageLinks = Array.from(document.querySelectorAll('a[href^="./"], a[href^="../"]'), a => [a, a.href])
const phrases = Array.from(document.querySelectorAll('[data-zh]'), el => [el, el.textContent])
let zh = new URLSearchParams(location.search).get('lang') === 'zh'
let timer
for(const button of [copy, language, menu]) if(button) button.hidden = false

function pageUrl(href) {
  const url = new URL(href, location.href)
  if (url.protocol === 'file:' && url.pathname.endsWith('/')) url.pathname += 'index.html'
  if (zh) url.searchParams.set('lang', 'zh')
  return url
}

// Bookmarks from the original one-page site still use fragment identifiers.
function followLegacyLink(){
  const page = {'#projects':'./software/', '#harmonyos':'./harmonyos/'}[location.hash]
  if(page) location.replace(pageUrl(page))
}

function closeMenu(){
  menu.setAttribute('aria-expanded', 'false')
  nav.classList.remove('open')
}
menu.addEventListener('click', () => {
  const open = nav.classList.toggle('open')
  menu.setAttribute('aria-expanded', String(open))
  if(open) links[0].focus({preventScroll:true})
})
document.addEventListener('click', e => {if(!menu.contains(e.target)) closeMenu()})
document.addEventListener('keydown', e => {
  if(e.key === 'Escape' && nav.classList.contains('open')){closeMenu();menu.focus()}
})
document.addEventListener('focusin', e => {if(!e.target.closest('header')) closeMenu()})

function setLanguage(){
  document.documentElement.lang = zh ? 'zh-Hans' : 'en'
  for(const [el,en] of phrases) el.textContent = zh ? el.dataset.zh : en
  for(const [a,href] of pageLinks) a.href = pageUrl(href)
  const label=language.querySelector('span')
  label.textContent=zh?'English':'中文'
  label.lang=zh?'en':'zh-Hans'
  language.setAttribute('aria-label',zh?'Switch to English':'切换至中文')
  nav.setAttribute('aria-label',zh?'页面导航':'Sections')
  menu.setAttribute('aria-label',zh?'菜单':'Menu')
  if(copy){
    copy.title=zh?'复制邮箱':'Copy email address'
    copy.setAttribute('aria-label',copy.title)
    $('#feedback').textContent=''
  }
  updateNav()
}
language.addEventListener('click',()=>{
  zh=!zh
  const url=new URL(location.href)
  if(zh) url.searchParams.set('lang','zh')
  else url.searchParams.delete('lang')
  try{history.replaceState({},'',url)}catch{}
  setLanguage()
})
copy?.addEventListener('click', async ()=>{
  const address=$('.email a span')
  clearTimeout(timer)
  let copied=false
  try {
    await navigator.clipboard.writeText(address.textContent)
    copied=true
  } catch {
    const range=document.createRange()
    range.selectNodeContents(address)
    const selection=window.getSelection()
    selection.removeAllRanges()
    selection.addRange(range)
    try{copied = document.execCommand('copy')}catch{}
    if(copied) selection.removeAllRanges()
  }
  $('#feedback').textContent = copied ? (zh?'已复制':'Email copied') : (zh?'已选中邮箱，请手动复制':'Address selected. Copy to clipboard.')
  timer=setTimeout(()=>$('#feedback').textContent='',2600)
})
function updateNav(){
  if(!sections.length) return
  let active=sections[0]
  const top=$('header').offsetHeight + Math.min(110,innerHeight/5)
  for(const a of sections.slice(1)) if($(a.hash).getBoundingClientRect().top<=top) active=a
  if(innerHeight+scrollY >= document.documentElement.scrollHeight-2){
    const requested=sections.find(a=>a.hash===location.hash)
    if(requested && $(requested.hash).getBoundingClientRect().top>=-2) active=requested
    else if(scrollY>0) active=sections.at(-1)
  }
  for(const a of sections){
    if(a===active) a.setAttribute('aria-current','location')
    else a.removeAttribute('aria-current')
  }
}
setLanguage()
if(sections.length){
  followLegacyLink()
  window.addEventListener('scroll',updateNav,{passive:true})
  window.addEventListener('hashchange',()=>{followLegacyLink();updateNav()})
  document.fonts.ready.then(updateNav)
}
window.addEventListener('pageshow',closeMenu)
window.addEventListener('resize',()=>{if(innerWidth>736) closeMenu();updateNav()})
