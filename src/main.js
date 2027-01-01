import { icon } from './icons.js'
import { escape as e, loadContent, validate } from './content.js'

const $ = selector => document.querySelector(selector)
const external = (url, label, attrs = '') => `<a href="${e(url)}" target="_blank" rel="noopener noreferrer" ${attrs}>${label}</a>`
const tags = value => `<div class="tags">${value.split(',').filter(t => t.trim()).map(t => `<span>${e(t.trim())}</span>`).join('')}</div>`
const heading = (symbol, title) => `<h2>${icon(symbol)}${title}</h2>`
const cover = item => item.cover ? `<img class="art" src="images/${e(item.cover)}.webp" alt="">` : `<div class="art placeholder">${icon('code')}</div>`
const projectLinks = item => [
  item.demo ? external(item.demo, 'Live demo ' + icon('external'), 'class="button primary"') : '',
  item.source ? external(item.source, icon('github') + ' Source code', 'class="button"') : ''
].join('')
const entry = item => `<article class="entry">
  <div><h3>${e(item.title)}</h3>${item.organization ? `<b>${e(item.organization)}</b>` : ''}
  ${item.description ? `<p>${e(item.description)}</p>` : ''}</div>
  <div class="date">${e(item.dates)}${item.url ? external(item.url, icon('external'), `aria-label="View ${e(item.title)}"`) : ''}</div>
</article>`

function render(data) {
  const {profile:p, projects, links, skills, experience, certificates, highlights} = data
  const name = p.name.trim().split(/\s+/)
  const email = `mailto:${e(p.email)}`
  const nav = {home:'Home', projects:'Projects', ...(experience.length && {experience:'Experience'}), ...(skills.length && {skills:'Skills'}), about:'About'}
  const socials = `<div class="socials">${links.map(({label,url}) => external(url,icon(label.toLowerCase()),`title="${e(label)}" aria-label="${e(label)}"`)).join('')}
    <a href="${email}" title="Email" aria-label="Email">${icon('email')}</a></div>`
  const resumeLabel = icon('file') + 'Résumé'
  document.title = p.name + ' · ' + p.role
  $('meta[name=description]').content = p.intro
  $('#site').innerHTML = `
    <a href="#projects" class="skip">Skip to projects</a>
    <header><div class="wrap bar">
      <a class="brand" href="#home"><img alt="" src="images/logo.svg"><span>${e(name[0])}<em>.dev</em></span></a>
      <nav id="nav">${Object.entries(nav).map(([key,label]) => `<a href="#${key}">${label}</a>`).join('')}</nav>
      <a class="talk button" href="#contact">Let's talk ${icon('external')}</a>
      <button id="menu" aria-controls="nav" aria-expanded="false" aria-label="Toggle navigation">${icon('menu')}</button>
    </div></header>
    <main>
      <section id="home">
        <div class="landscape" aria-hidden="true"></div>
        <div class="wrap hero">
          <div class="intro">
            ${p.status ? `<div class="status"><i></i>${e(p.status)}</div>` : ''}
            <h1>${e(name[0])}${name.length>1 ? '<br>' + e(name.slice(1).join(' ')) : ''}<em>.</em></h1>
            <div class="role"><em>&gt;</em> ${e(p.role)}<i></i></div>
            <p>${e(p.intro)}</p>
            <div class="actions"><a class="button primary" href="#projects">View projects ${icon('down')}</a>
            ${p.resume ? external(p.resume,resumeLabel,'class="button"') : `<button id="resume" class="button">${resumeLabel}</button>`}</div>
            <div class="connect">${socials}<span class="location">${icon('pin')}${e(p.location)}</span></div>
          </div>
          <div class="music"><button id="sound" aria-pressed="false" title="Play or pause Dusk, an original instrumental"><span class="wave"><i></i><i></i><i></i><i></i><i></i></span><span>Play music</span></button>
          <label hidden id="volume">Dusk <input type="range" aria-label="Music volume" min="0" max="100" value="28"></label></div>
          <audio preload="none" loop src="dusk.mp3"></audio>
        </div>
      </section>
      <div class="wrap">
        <section id="projects" class="section">
          <div class="section-top">${heading('folder','Featured projects')}
          ${projects.length > 3 ? `<button id="all" aria-expanded="false" aria-controls="cards">All projects ${icon('arrow')}</button>` : ''}</div>
          <div class="cards" id="cards">${projects.map((item,index) => `<article class="card" ${index >= 3 ? 'hidden' : ''}>
            <div class="cover">${cover(item)}</div>
            <div class="info"><h3><button data-project="${index}">${e(item.title)} ${icon('external')}</button></h3>
            <p>${e(item.description)}</p>${tags(item.tech)}</div>
          </article>`).join('')}</div>
        </section>
        ${experience.length ? `<section class="section" id="experience">${heading('briefcase','Experience')}${experience.map(entry).join('')}</section>` : ''}
        ${skills.length ? `<section class="section" id="skills">${heading('code','Tech stack')}<div class="stack">${skills.map(item=>`<article><h3>${e(item.title)}</h3>${tags(item.tech)}</article>`).join('')}</div></section>` : ''}
        ${certificates.length ? `<section class="section" id="certificates">${heading('award','Certificates')}${certificates.map(entry).join('')}</section>` : ''}
        ${highlights.length ? `<section class="section" id="highlights">${heading('folder','Highlights')}${highlights.map(entry).join('')}</section>` : ''}
        <section class="section" id="about">${heading('user','About me')}<div class="bio"><p>${e(p.about)}</p><p>${e(p.learning)}</p></div></section>
      </div>
      <section id="contact"><div class="wrap">
        <h2>Let’s talk<em>.</em></h2>
        <div class="address"><a href="${email}">${e(p.email)}</a><button id="copy" aria-label="Copy email">${icon('copy')}</button><span role="status"></span></div>
        ${socials}
      </div></section>
    </main>
    <footer class="wrap"><span>© ${new Date().getFullYear()} ${e(p.name)}</span><a href="#home">Back to top ${icon('up')}</a></footer>
    <dialog aria-labelledby="dialog-title"><button class="close" aria-label="Close">${icon('close')}</button><div id="details"></div></dialog>`

  const dialog = $('dialog')
  function show(body) {
    $('#details').innerHTML = body
    dialog.showModal()
    dialog.scrollTop = 0
  }
  $('.close').onclick = () => dialog.close()
  dialog.onclick = event => { if (event.target === dialog) dialog.close() }
  $('#cards').onclick = event => {
    const target = event.target.closest('[data-project]')
    if (!target) return
    const item = projects[target.dataset.project]
    show(`${cover(item)}<div class="info"><h2 id="dialog-title">${e(item.title)}</h2>${tags(item.tech)}
      <p>${e(item.description)}</p><p>${e(item.details)}</p><div class="actions">${projectLinks(item)}</div></div>`)
  }
  $('#all')?.addEventListener('click', function() {
    const expanded = this.getAttribute('aria-expanded') !== 'true'
    this.setAttribute('aria-expanded',expanded)
    this.innerHTML = expanded ? 'Show less ' + icon('up') : 'All projects ' + icon('arrow')
    document.querySelectorAll('.card:nth-child(n+4)').forEach(card => card.hidden = !expanded)
    $('#projects h2').innerHTML = icon('folder') + (expanded ? 'All projects' : 'Featured projects')
  })
  $('#resume')?.addEventListener('click', () => {
    const group = (title,items,format=entry) => items.length ? `<h3>${title}</h3>${items.map(format).join('')}` : ''
    show(`<div class="cv info"><h2 id="dialog-title">${e(p.name)}</h2>
      <p>${e(p.role)} · ${e(p.location)} · <a href="${email}">${e(p.email)}</a></p>
      ${links.map(link=>external(link.url,e(link.label))).join(' · ')}
      <div class="actions"><button class="primary button" id="print">Print / Save PDF</button></div>
      ${group('Experience',experience)}
      ${group('Selected projects',projects.slice(0,3),item=>entry({...item,url:item.demo || item.source}))}
      ${group('Skills',skills,item=>`<p><strong>${e(item.title)}</strong> · ${e(item.tech)}</p>`)}
      ${group('Certificates',certificates)}${group('Highlights',highlights)}</div>`)
    $('#print').onclick = () => window.print()
  })
  $('#copy').onclick = async function() {
    try {
      await navigator.clipboard.writeText(p.email)
      this.nextElementSibling.textContent = 'Copied!'
    } catch {
      const range = document.createRange()
      range.selectNodeContents(this.previousElementSibling)
      getSelection().removeAllRanges()
      getSelection().addRange(range)
      this.nextElementSibling.textContent = 'Email selected'
    }
    setTimeout(() => this.nextElementSibling.textContent = '',2500)
  }
  const player = $('audio')
  const volume = $('#volume input')
  try { volume.value = localStorage.getItem('dusk-volume') ?? '28' } catch {}
  player.volume = volume.valueAsNumber / 100
  volume.oninput = () => {
    player.volume = volume.valueAsNumber / 100
    try { localStorage.setItem('dusk-volume', volume.value) } catch {}
  }
  $('#sound').onclick = async function() {
    try {
      if (player.paused) await player.play()
      else player.pause()
      $('#volume').hidden = player.paused
      this.setAttribute('aria-pressed', !player.paused)
      this.lastElementChild.textContent = player.paused ? 'Play music' : 'Pause music'
    } catch { this.lastElementChild.textContent = 'Retry music' }
  }
  const menu = $('#menu')
  function toggle(open) {
    menu.setAttribute('aria-expanded',open)
    menu.innerHTML = icon(open ? 'close' : 'menu')
    $('#nav').classList.toggle('open', open)
  }
  menu.onclick = () => toggle(!$('#nav').classList.contains('open'))
  document.addEventListener('click', event => { if (!event.composedPath().includes(menu) && menu.getAttribute("aria-expanded") === "true") toggle(false) })
  document.addEventListener('keydown', event => { if (event.key === 'Escape') toggle(false) })
  const sections = Object.keys(nav).map(id => $('#'+id))
  function trackSection() {
    const active = sections.filter(section => section.getBoundingClientRect().top <= 145).at(-1) || sections[0]
    document.querySelectorAll('nav a').forEach(a => {
      if (a.hash === '#' + active.id) a.setAttribute('aria-current','location')
      else a.removeAttribute('aria-current')
    })
    $('header').classList.toggle('scrolled',scrollY > 50)
  }
  addEventListener('scroll', trackSection, {passive:true})
  if (location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView({behavior:'instant'})
  trackSection()
}
try {
  const preview = location.search === '?preview' && window.parent !== window
  render(preview ? validate(JSON.parse(sessionStorage.getItem('portfolio-preview'))) : await loadContent())
} catch (error) {
  console.error(error)
  $('.fallback')?.append(' Portfolio unavailable. Please reload.')
}
