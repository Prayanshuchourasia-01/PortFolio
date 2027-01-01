// Shared by the public site and the editor. A trailing * means required.
export const fields = {
  profile: ['name*', 'role*', 'location*', 'status', 'intro*', 'about*', 'learning', 'email*', 'education', 'university', 'academicDetails', 'diploma', 'college', 'resume'],
  links: ['label*', 'url*'],
  projects: ['title*', 'description*', 'details', 'tech*', 'cover', 'source', 'demo'],
  experience: ['title*', 'organization*', 'dates*', 'description*', 'url'],
  skills: ['title*', 'tech*'],
  certificates: ['title*', 'organization*', 'dates', 'url'],
  highlights: ['title*', 'description*', 'dates', 'url']
}
export const covers = {vault:'Blue shield', academia:'Purple calendar', lumino:'Golden light', valley:'Forest valley'}
export const urls = ['url', 'source', 'demo', 'resume']
export const escape = value => String(value ?? '').replace(/[&<>"']/g, c => ({
  '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'
})[c])

export function validate(data) {
  for (const [group, keys] of Object.entries(fields)) {
    const list = group === 'profile' ? [data[group]] : data[group]
    if (!Array.isArray(list) || (group === 'projects' && !list.length)) throw Error(`Check ${group}. At least one project is required.`)
    list.forEach((item, index) => {
      const problem = field => { throw Error(`Check ${group} ${index + 1} — ${field}.`) }
      if (!item || typeof item !== 'object' || Array.isArray(item)) problem('invalid item')
      for (const entry of keys) {
        const key = entry.replace('*', '')
        const value = item[key] ?? ''
        if (typeof value !== 'string' || (entry.endsWith('*') && !value.trim())) problem(key)
        if (!value) continue
        if (urls.includes(key) && (!/^https:\/\/[^\s]+$/i.test(value) || !URL.canParse(value))) problem(key + ' must be an HTTPS link')
        if (key === 'email' && !/^[^\s@?&#]+@[^\s@?&#]+\.[^\s@?&#]+$/.test(value)) problem(key)
        if (key === 'cover' && !Object.hasOwn(covers, value)) problem(key)
      }
    })
  }
  return data
}

export async function loadContent() {
  const response = await fetch(new URL('../content/portfolio.json', import.meta.url), {cache:'no-cache'})
  if (!response.ok) throw Error('Unable to load the portfolio. Please reload.')
  return validate(await response.json())
}
