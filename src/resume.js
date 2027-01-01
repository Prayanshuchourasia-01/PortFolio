import {escape as e} from './content.js'

const link = (url, label) => url ? `<a href="${e(url)}" target="_blank" rel="noopener noreferrer">${e(label)}</a>` : e(label)
const section = (name, items, format) => items.length ? `<section><h3>${name}</h3>${items.map(format).join('')}</section>` : ''
function record(item) {
  return `<article><div class="line"><strong>${link(item.url,item.title)}</strong><time>${e(item.dates)}</time></div>
    ${item.organization ? `<b>${e(item.organization)}</b>` : ''}
    ${item.description ? `<p>${e(item.description)}</p>` : ''}</article>`
}
function project(item) {
  return `<article><div class="line"><strong>${e(item.title)}</strong><span>${[item.demo && link(item.demo,'Live app'), item.source && link(item.source,'Source')].filter(Boolean).join(' · ')}</span></div>
    <b>${e(item.tech)}</b><p>${e(item.description)}</p></article>`
}
export function education(p) {
  const degrees = [
    {title:p.education, organization:p.university, description:p.academicDetails},
    {title:p.diploma, organization:p.college}
  ]
  return section('Education',degrees.filter(d=>d.title),record)
}
export function resume({profile:p,links,experience,projects,skills,certificates,highlights}) {
  return `<div class="cv">
    <div class="tools"><button class="primary button" id="print">Print / Save PDF</button></div>
    <div class="paper">
      <h2 id="dialog-title">${e(p.name)}</h2>
      <div class="subtitle">${e(p.role)} · ${e(p.location)}</div>
      <div class="contacts">${[link('mailto:'+p.email,p.email),link('https://prayanshuchourasia-01.github.io/PortFolio/','Portfolio'),...links.map(x=>link(x.url,x.label))].join(' &nbsp; / &nbsp; ')}</div>
      ${education(p)}
      ${section('Selected experience',experience.slice(0,3),record)}
      ${section('Selected projects',projects.slice(0,2),project)}
      ${section('Technical skills',skills,item=>`<div class="skill-line"><strong>${e(item.title)}</strong><span>${e(item.tech)}</span></div>`)}
      ${certificates.length ? `<section><h3>Selected certifications</h3><p>${certificates.slice(0,3).map(item=>link(item.url,item.title)).join(' · ')}</p></section>` : ''}
      ${section('Highlights',highlights,item=>record({...item,description:''}))}
    </div></div>`
}
