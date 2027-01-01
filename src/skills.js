import {escape as e} from './content.js'
import {icon} from './icons.js'

const artwork = new Map(Object.entries({
  'c++':'cplusplus', html:'html5', css:'css3', 'tailwind css':'tailwindcss',
  vite:'vitejs', 'node.js':'nodejs',
  ...Object.fromEntries('javascript python java c react express mongodb mysql firebase fastapi git github android jupyter postman figma'.split(' ').map(id=>[id,id]))
}))
const names = value => value.split(',').map(s=>s.trim()).filter(Boolean)

function badge(name) {
  const id = artwork.get(name.toLowerCase())
  return id ? `<img class="logo-${id}" loading="lazy" src="images/tech/${id}.svg" width="30" height="30" alt="">` : icon('code')
}

export function toolkit(groups) {
  return `<div class="stack">${groups.map((group,index)=>`
    <article>
      <h3><span>${String(index+1).padStart(2,'0')}</span>${e(group.title)}</h3>
      <div class="tech-grid">${names(group.tech).map(name=>`<div class="tech">${badge(name)}${e(name)}</div>`).join('')}</div>
    </article>`).join('')}</div>`
}
