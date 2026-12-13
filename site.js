const root = document.documentElement
const theme = document.querySelector('#theme')
theme.hidden = false
function syncTheme() {
  theme.setAttribute('aria-pressed', root.classList.contains('dark'))
}
syncTheme()
theme.onclick = () => {
  const dark = root.classList.toggle('dark')
  syncTheme()
  try { localStorage.guardTheme = dark ? 'dark' : 'light' } catch {}
}

const form = document.querySelector('form')
if (form) {
  const ar = root.lang === 'ar'
  const goals = [...document.querySelectorAll('[name=goal]')]
  const contacts = [...document.querySelectorAll('#contact a[href^="mailto"]')]
  const defaults = contacts.map(a => a.href)
  function contextualize(topic) {
    contacts.forEach((a,i) => {
      a.href = defaults[i] + (defaults[i].includes('?') ? '%20-%20' : '?subject=') + encodeURIComponent(topic)
    })
  }
  goals.forEach(goal => goal.ontoggle = () => {
    if (goal.open) contextualize(goal.querySelector('summary').textContent)
  })
  function reveal() {
    const target = document.getElementById(location.hash.slice(1))
    if (!target?.matches('article,details')) return
    const detail = target.matches('article') ? target.querySelector('details') : target
    detail.open = true
    detail.querySelector('summary').focus({preventScroll:true})
    target.scrollIntoView()
  }
  window.addEventListener('hashchange', reveal)
  reveal()
  form.hidden = false
  form.closest("details").hidden = false
  form.onsubmit = event => {
    event.preventDefault()
    const [industry,objective,level] = [...form.querySelectorAll('select')].map(s => s.selectedIndex)
    const frameworks = ['PCI DSS','SOC 2','ISO/IEC 27001']
    const steps = ar ? ['احصر الخدمات المهمة وسمّ مسؤولاً لكل خدمة.','افحص عينة من الأدلة وحدد فجوات التنفيذ.','أعد اختبار الضوابط وقارن النتائج بالمراجعة السابقة.'] :
      ['List essential services and assign an owner to each.','Sample evidence and identify gaps in implementation.','Retest controls and compare findings with the previous review.']
    const goal = goals[objective]
    const result = form.querySelector('[role=status]')
    const link = document.createElement('a')
    link.href = '#' + goal.id
    link.textContent = goal.querySelector('summary').textContent + ' ↓'
    const note = document.createElement('p')
    note.textContent = steps[level] + ' ' + goal.querySelectorAll('p')[1].textContent +
      (ar ? ' أطر تستحق الدراسة بحسب النطاق: ' : ' Investigate, depending on scope: ') + frameworks[industry] + ' · NIST CSF 2.0'
    result.replaceChildren(note,link,document.createElement('br'),goal.querySelector('.related').cloneNode(true),document.createElement('br'),goal.querySelector('.btn').cloneNode(true))
    contextualize(goal.querySelector('summary').textContent)
  }
  form.onchange = () => form.querySelector('[role=status]').replaceChildren()
}
