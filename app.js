const $ = id => document.getElementById(id)
const examples = {
  clean: 'find . -type f -name "*.log" -mtime +7 -delete',
  read: 'find . -type f -name "*.log"',
  pipe: 'cat access.log | grep ERROR | sort | uniq -c'
}
const files = ['app.log','server.log','debug.log','config.json','access.log'].map(name => ({name}))
let selected, current
function element(tag, text) {
  const el = document.createElement(tag)
  el.textContent = text
  return el
}
function loadExample(key) {
  current = key
  selected = null
  $('cmd').value = examples[key]
  files.forEach((f,i) => f.hours = [288,191,192,360,48][i])
  render()
}
for (const key in examples) $(key).onclick = () => loadExample(key)
$('reset').onclick = () => loadExample(current)
$('cmd').oninput = () => {selected = null; render()}
function render() {
  for (const key in examples) $(key).setAttribute('aria-pressed', $('cmd').value === examples[key])
  let model
  try { model = simulate($('cmd').value, files) }
  catch (error) {
    $('view').hidden = true
    $('status').className = 'warn'
    $('status').textContent = 'No preview • '+error.message
    return
  }
  $('view').hidden = false
  const {pipeline, deletion, stages} = model
  const index = selected ?? stages.length-1
  const stage = stages[index]
  const total = stages.at(-1).rows.length
  $('status').className = deletion ? 'warn' : ''
  $('status').textContent = deletion ? 'Deletion requested • '+total+' of 5 sample files targeted' :
    'Read only • '+ total + (pipeline ? ' output lines' : ' matching files')
  $('steps').replaceChildren()
  stages.forEach((s,i) => {
    const btn = element('button', s.label)
    btn.append(element('small',s.rows.length))
    btn.setAttribute('aria-pressed',i === index)
    btn.onclick = () => {selected = i; render(); $('steps').children[i].focus()}
    $('steps').append(btn)
  })
  $('help').textContent = stage.help
  $('title').textContent = pipeline ? 'Output after '+stage.label : 'Sample folder'
  $('count').textContent = 'Step '+(index+1)+' / '+stages.length
  $('note').textContent = pipeline ? 'Select any stage to inspect its output.' : 'Change the hours to test a different age. Select a command part to inspect that step.'
  const results = $('results')
  if (pipeline) {
    results.replaceChildren(element('pre',stage.rows.join('\n') || '(no output)'))
    return
  }
  const table = element('table','')
  const head = table.insertRow()
  for (const h of ['File','Age (hours)','At this step','Reason']) head.append(element('th',h))
  files.forEach((file,i) => {
    const row = table.insertRow()
    row.insertCell().textContent = file.name
    const age = element('input','')
    age.type = 'number'
    age.min = 0
    age.max = 99999
    age.required = true
    age.value = file.hours
    age.setAttribute('aria-label',file.name+' age in hours')
    age.onchange = () => {
      if (!age.checkValidity()) {age.value = file.hours; return}
      file.hours = age.valueAsNumber
      render()
    }
    row.insertCell().append(age)
    const blocked = stages.slice(0,index+1).find(s => !s.rows.includes(i))
    const target = !blocked && deletion && index === stages.length-1
    if (target) row.className = 'danger'
    row.insertCell().textContent = blocked ? 'Skipped' : target ? 'Would delete' : 'Matched'
    row.insertCell().textContent = blocked ? 'Failed '+blocked.label : Math.floor(file.hours/24)+' full days old'
  })
  results.replaceChildren(table)
}
loadExample('clean')
