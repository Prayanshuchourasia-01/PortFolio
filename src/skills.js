import {escape as e} from './content.js'
import {icon} from './icons.js'

const artwork = new Map(Object.entries({
  'scikit-learn':'scikitlearn', pandas:'pandas', numpy:'numpy', 'c++':'cplusplus', html:'html5', css:'css3', 'tailwind css':'tailwindcss',
  vite:'vitejs', 'node.js':'nodejs',
  ...Object.fromEntries('javascript python java c react express mongodb mysql firebase fastapi git github android jupyter postman figma'.split(' ').map(id=>[id,id]))
}))
const names = value => value.split(',').map(s=>s.trim()).filter(Boolean)

function badge(name) {
  const id = artwork.get(name.toLowerCase())
  return id ? `<img class="logo-${id}" loading="lazy" src="images/tech/${id}.svg" width="30" height="30" alt="">` : icon('code')
}

function matches(projects, name) {
  return projects.flatMap((item,i)=>names(item.tech).some(t=>t.toLowerCase()===name.toLowerCase()) ? [i] : [])
}

function tile(name, projects) {
  const body = badge(name) + e(name)
  return matches(projects,name).length
    ? `<button class="tech" data-skill="${e(name)}" aria-label="Projects using ${e(name)}">${body}${icon('external')}</button>`
    : `<div class="tech">${body}</div>`
}

export function workFor(name, projects) {
  return `<div class="info evidence"><h2 id="dialog-title">${badge(name)}${e(name)}</h2>
    <p>Projects using ${e(name)}</p>
    ${matches(projects,name).map(i=>{
      const item = projects[i]
      return `<button data-project="${i}">${item.cover ? `<img alt="" src="images/${item.cover}.webp">` : icon('code')}
        <span><strong>${e(item.title)}</strong><small>${e(item.description)}</small></span>${icon('arrow')}</button>`
    }).join('')}</div>`
}

export function toolkit(groups,projects) {
  return `<p class="skill-guide">Select a skill marked ${icon("external")} to explore the projects I built with it.</p><div class="stack">${groups.map((group,index)=>`
    <article>
      <h3><span>${String(index+1).padStart(2,'0')}</span>${e(group.title)}</h3>
      <div class="tech-grid">${names(group.tech).map(name=>tile(name,projects)).join('')}</div>
    </article>`).join('')}</div>`
}
