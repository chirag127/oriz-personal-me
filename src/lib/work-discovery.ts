export interface ProjectDiscoveryItem {
  name: string
  text: string
  tech: readonly string[]
  archived: boolean
}

export interface ContributionDiscoveryItem {
  project: string
  label: string
  text: string
}

export type DiscoveryState = Record<string, string>

const normalized = (value: string) => value.trim().toLowerCase()

export function matchesProject(project: ProjectDiscoveryItem, state: DiscoveryState): boolean {
  const query = normalized(state.q || '')
  return (!query || [project.name, project.text, ...project.tech].some((value) => value.toLowerCase().includes(query)))
    && (!state.technology || project.tech.includes(state.technology))
    && (!state.status || (project.archived ? 'archived' : 'current') === state.status)
}

export function matchesContribution(contribution: ContributionDiscoveryItem, state: DiscoveryState): boolean {
  const query = normalized(state.q || '')
  return (!query || [contribution.project, contribution.label, contribution.text].some((value) => value.toLowerCase().includes(query)))
    && (!state.project || contribution.project === state.project)
}

/** Enhance server-rendered cards only after the controls and handlers are ready. */
export function setupWorkDiscovery<T>(options: {
  form: HTMLFormElement
  cards: NodeListOf<HTMLElement>
  items: readonly T[]
  keys: readonly string[]
  matches: (item: T, state: DiscoveryState) => boolean
  noun: string
}): void {
  const { form, cards, items, keys, matches, noun } = options
  const result = form.querySelector<HTMLElement>('[data-discovery-result]')!
  const empty = form.querySelector<HTMLElement>('[data-discovery-empty]')!
  const clear = form.querySelector<HTMLButtonElement>('[data-discovery-clear]')!
  const controls = keys.map((key) => form.elements.namedItem(key) as HTMLInputElement | HTMLSelectElement)
  let editingSearch = false

  const state = (): DiscoveryState => Object.fromEntries(controls.map((control) => [control.name, control.value]))
  const render = () => {
    const current = state()
    let count = 0
    cards.forEach((card, index) => {
      const visible = matches(items[index], current)
      card.hidden = !visible
      if (visible) count++
    })
    result.textContent = `${count} ${noun}${count === 1 ? '' : 's'} found.`
    empty.hidden = count !== 0
  }
  const updateUrl = (mode: 'push' | 'replace') => {
    const url = new URL(window.location.href)
    controls.forEach((control) => {
      const value = control.name === 'q' ? control.value.trim() : control.value
      if (value) url.searchParams.set(control.name, value)
      else url.searchParams.delete(control.name)
    })
    if (url.href === window.location.href) return false
    window.history[mode === 'push' ? 'pushState' : 'replaceState'](null, '', url)
    return true
  }
  const restore = () => {
    const params = new URLSearchParams(window.location.search)
    controls.forEach((control) => { control.value = params.get(control.name) || '' })
    editingSearch = false
    render()
    updateUrl('replace')
  }

  form.addEventListener('submit', (event) => event.preventDefault())
  controls.forEach((control) => {
    if (control instanceof HTMLInputElement) {
      control.addEventListener('input', () => {
        if (updateUrl(editingSearch ? 'replace' : 'push')) editingSearch = true
        render()
      })
      control.addEventListener('blur', () => { editingSearch = false })
    } else {
      control.addEventListener('change', () => {
        editingSearch = false
        updateUrl('push')
        render()
      })
    }
  })
  clear.addEventListener('click', () => {
    controls.forEach((control) => { control.value = '' })
    editingSearch = false
    updateUrl('push')
    render()
  })
  window.addEventListener('popstate', restore)
  restore()
  form.hidden = false
}
