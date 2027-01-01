import {fields, covers, urls, escape as e, validate, loadContent} from '../src/content.js'

const $ = id => document.getElementById(id)
const notice = message => $('notice').textContent = message
const key = 'portfolio-draft-v1'
const labels = {education:'Degree',university:'University',academicDetails:'Year, CGPA and specialization',diploma:'Previous qualification',college:'Previous college and affiliation',links:'Social links',tech:'Technologies, separated by commas',dates:'Date or period',organization:'Company, school or issuer',resume:'External résumé URL (optional)',source:'Source URL',demo:'Demo URL',url:'Link',status:'Availability',learning:'Current interests',cover:'Artwork',intro:'Introduction'}
const label = k => labels[k] || k[0].toUpperCase() + k.slice(1)
let draft, base

function save() {
  $('instructions').hidden = true
  try {
    localStorage.setItem(key,JSON.stringify({base,draft}))
    notice('Draft saved in this browser')
  } catch { notice('Storage unavailable. Keep this tab open until you download your changes.') }
}

function field(entry,item) {
  const name = entry.replace('*','')
  const value = e(item[name])
  const text = ['description','details','about','learning','intro'].includes(name)
  const input = name === 'cover'
    ? `<select name="cover"><option value="">Code symbol</option>${Object.entries(covers).map(([id,title])=>`<option value="${id}" ${value===id?'selected':''}>${title}</option>`).join('')}</select>`
    : text ? `<textarea name="${name}">${value}</textarea>`
    : `<input name="${name}" type="${urls.includes(name)?'url':name==='email'?'email':'text'}" value="${value}">`
  return `<label>${label(name)}${entry.endsWith('*')?' *':''}${input}</label>`
}

function draw(open=0) {
  const group = $('group').value
  const solo = group === 'profile'
  const list = solo ? [draft.profile] : draft[group]
  const items = $('items')
  items.innerHTML = ''
  function action(parent,title,callback) {
    const button = document.createElement('button')
    button.className = 'button'
    button.textContent = title
    button.onclick = callback
    parent.append(button)
  }
  list.forEach((item,index)=>{
    const row = document.createElement(solo?'article':'details')
    row.open = index === open
    const title = () => item.title || item.label || 'New entry'
    row.innerHTML = (solo?'':`<summary>${e(title())}</summary>`) + fields[group].map(entry=>field(entry,item)).join('')
    row.oninput = event => {
      item[event.target.name] = event.target.value
      if (!solo) row.querySelector('summary').textContent = title()
      save()
    }
    if (!solo) {
      const actions = document.createElement('div')
      actions.className = 'actions'
      const move = to => {
        list.splice(index,1)
        list.splice(to,0,item)
        save()
        draw(to)
      }
      if(index) action(actions,'Move up',()=>move(index-1))
      if(index<list.length-1) action(actions,'Move down',()=>move(index+1))
      action(actions,'Remove',()=>{
        if(confirm('Remove this entry from your draft?')) {
          list.splice(index,1)
          save()
          draw()
        }
      })
      row.append(actions)
    }
    items.append(row)
  })
  if(!solo) action(items,'+ Add entry',()=>{
    list.unshift({})
    save()
    draw()
    items.querySelector('input')?.focus()
  })
}

async function check(publish) {
  if(!draft) return
  try {
    validate(draft)
    if(!publish) {
      sessionStorage.setItem('portfolio-preview',JSON.stringify(draft))
      document.querySelector('iframe').src = '../?preview'
      document.querySelector('dialog').showModal()
      return
    }
    const current = JSON.stringify(await loadContent())
    if(current !== base && current !== JSON.stringify(draft)) throw Error('The online portfolio changed. Compare your draft with the site before discarding it and starting again.')
    const a = document.createElement('a')
    a.download = 'portfolio.json'
    a.href = URL.createObjectURL(new Blob([JSON.stringify(draft,null,2)+'\n'],{type:'application/json'}))
    a.click()
    setTimeout(()=>URL.revokeObjectURL(a.href),30000)
    $('instructions').hidden = false
    notice('Your file is ready. Complete the upload below.')
    window.scrollTo(0,0)
  } catch(error) { notice(error.message) }
}

try {
  const data = await loadContent()
  base = JSON.stringify(data)
  draft = data
  let saved
  try { saved = JSON.parse(localStorage.getItem(key)) } catch {}
  if(saved && JSON.stringify(saved.draft)!==base) {
    draft = saved.draft
    notice(saved.base===base?'Restored your local draft':'Online content changed. Compare this older draft before discarding it.')
    base = saved.base
  } else notice('Showing published content')
  $('group').innerHTML = Object.keys(fields).map(k=>`<option value="${k}">${label(k)}</option>`).join('')
  $('group').onchange = ()=>draw()
  $('controls').hidden = false
  $('preview').onclick = ()=>check(false)
  $('publish').onclick = ()=>check(true)
  $('close').onclick = ()=>document.querySelector('dialog').close()
  document.querySelector('dialog').onclose = ()=>document.querySelector('iframe').src='about:blank'
  $('reset').onclick = ()=>{
    if(confirm('Discard local edits and load the published portfolio?')) {
      localStorage.removeItem(key)
      location.reload()
    }
  }
  draw()
} catch(error) { notice(error.message) }
