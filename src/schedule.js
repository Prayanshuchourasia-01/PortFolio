// A self-contained illustration of moving missed work into free study slots.
export function hasDemo(item) {
  return item.source?.replace(/\/$/,'') === 'https://github.com/Prayanshuchourasia-01/AcademiaSync'
}

export function scheduleDemo(item) {
  if (!hasDemo(item)) return ''
  return `<section class="planner">
    <small>INTERACTIVE EXAMPLE</small>
    <h3>What if class runs late?</h3>
    <label>Delay the start of study time
      <input type="range" min="0" max="3" step="1" value="0" aria-label="Study delay in half hours">
    </label>
    <div class="slots"></div>
    <output aria-live="polite"></output>
  </section>`
}

export function setupSchedule(root) {
  const slider = root.querySelector('.planner input')
  if (!slider) return
  const tasks = ['Binary search', 'React lab', 'Exam prep']
  const times = ['4:00', '4:30', '5:00', '5:30', '6:00', '6:30']
  function update() {
    const delay = slider.valueAsNumber
    const queue = [...tasks]
    const description = delay ? delay*30+' minutes late' : 'On time'
    slider.setAttribute('aria-valuetext',description)
    root.querySelector('.slots').innerHTML = times.map((time,i)=>{
      const fixed = i===3
      const blocked = i<delay
      const task = fixed ? 'Team call' : blocked ? 'In class' : queue.shift()
      const status = fixed ? 'fixed' : blocked ? 'late' : task ? 'study' : 'free'
      return `<div class="${status}"><time>${time} PM</time>${task || 'Free'}</div>`
    }).join('')
    root.querySelector('.planner output').textContent = description + ' · ' +
      (queue.length ? queue.join(', ') + ' moves to tomorrow.' : 'All three sessions fit before 7 PM.')
  }
  slider.oninput = update
  update()
}
