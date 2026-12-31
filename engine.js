// A closed grammar. Nothing in this file calls a shell or touches a disk.
function simulate(source, files) {
  if (source.length > 500) throw Error('Limit the command to 500 characters.')
  if (/[\r\n]/.test(source)) throw Error('Use one command on a single line.')
  const input = source.trim()
  const stages = []
  function step(label, help, rows) {
    stages.push({label, help, rows})
  }
  if (input.startsWith('find ')) {
    const tokens = input.split(/\s+/)
    if (tokens.shift() !== 'find' || tokens.shift() !== '.') throw Error('Start with find .')
    let rows = files.map((_, i) => i)
    step('find .', 'Search the sample folder. This model contains regular files only.', rows)
    if (tokens.shift() !== '-type' || tokens.shift() !== 'f') throw Error('Include -type f to limit the search to regular files.')
    step('-type f', 'Keep regular files. Directories are excluded.', rows)
    let deletion = false
    while (tokens.length) {
      const flag = tokens.shift()
      const value = tokens.shift()
      if (flag === '-name') {
        const pattern = /^(['"])([a-zA-Z0-9_.?*-]+)\1$/.exec(value || '')
        if (!pattern || pattern[2].length > 60) throw Error('Use a quoted filename pattern like "*.log" (60 characters max).')
        rows = rows.filter(i => matches(files[i].name, pattern[2]))
        step(flag+' '+value, 'Match the filename, case sensitively. * matches any number of characters and ? matches one.', rows)
      } else if (flag === '-mtime') {
        if (!/^[+-]?\d{1,5}$/.test(value || '')) throw Error('Try -mtime +7, -mtime 7 or -mtime -7.')
        const n = Math.abs(Number(value))
        const relation = value.startsWith('+') ? 'more than' : value.startsWith('-') ? 'fewer than' : 'exactly'
        rows = rows.filter(i => {
          const days = Math.floor(files[i].hours / 24)
          return relation === 'more than' ? days > n : relation === 'fewer than' ? days < n : days === n
        })
        step(flag+' '+value, 'Keep files with '+relation+' '+n+' complete 24-hour periods since modification.', rows)
      } else if (flag === '-delete' && value === undefined) {
        deletion = true
        step(flag, 'A real find would attempt to delete every remaining file. This preview changes nothing.', rows)
      } else throw Error('Supported after -type f: -name "*.log", -mtime +7 and an optional final -delete.')
    }
    return {stages, deletion, pipeline:false}
  }
  const parts = input.split('|').map(s => s.trim())
  if (parts.shift() !== 'cat access.log') throw Error('Outside this demo. Start with find . -type f or cat access.log.')
  let rows = ['INFO start','ERROR timeout','INFO ready','ERROR denied','ERROR timeout','WARN busy','ERROR denied','ERROR timeout']
  step('cat access.log', 'Read eight lines from the sample log.', rows)
  for (const part of parts) {
    const grep = /^grep (?:([A-Za-z0-9_]+)|(['"])([A-Za-z0-9_ ]+)\2)$/.exec(part)
    if (grep) {
      rows = rows.filter(s => s.includes(grep[1] || grep[3]))
      step(part, 'Keep lines containing this literal text, matching case.', rows)
    } else if (part === 'sort') {
      rows = [...rows].sort()
      step(part, 'Sort the ASCII lines in byte order. Identical lines now sit together.', rows)
    } else if (part === 'uniq -c') {
      const groups = []
      for (const line of rows) {
        if (groups.at(-1)?.line === line) groups.at(-1).count++
        else groups.push({line, count:1})
      }
      rows = groups.map(g => String(g.count).padStart(7)+' '+g.line)
      step(part, 'Count adjacent identical lines. Compare the result with and without sort.', rows)
    } else throw Error('After | use grep ERROR, sort or uniq -c.')
  }
  return {stages, pipeline:true, deletion:false}
}

// Dynamic programming avoids exponential backtracking on repeated wildcards.
function matches(name, pattern) {
  let prev = Array(name.length+1).fill(false)
  prev[0] = true
  for (const c of pattern) {
    const next = [c === '*' && prev[0]]
    for (let j=1; j<=name.length; j++) {
      next[j] = c === '*' ? prev[j] || next[j-1] : prev[j-1] && (c === '?' || c === name[j-1])
    }
    prev = next
  }
  return prev[name.length]
}
if (typeof module !== 'undefined') module.exports = {simulate, matches}
