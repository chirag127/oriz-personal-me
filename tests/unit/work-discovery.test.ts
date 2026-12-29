import assert from 'node:assert/strict'
import { test } from 'node:test'
import { CONTRIBUTIONS, RESUME_PROJECTS } from '../../src/data/profile.ts'
import { matchesContribution, matchesProject } from '../../src/lib/work-discovery.ts'

test('project search trims and ignores case while combining technology and status', () => {
  const state = { q: '  cLaSsIfIcAtIoN  ', technology: 'Python', status: 'archived' }
  assert.deepEqual(RESUME_PROJECTS.filter((project) => matchesProject(project, state)).map((project) => project.name), ['sponsorblock-ai'])
  assert.deepEqual(RESUME_PROJECTS.filter((project) => matchesProject(project, { ...state, status: 'current' })), [])
  assert.ok(RESUME_PROJECTS.some((project) => matchesProject(project, { q: '  mAnIfEsT v3 ' })))
  assert.equal(RESUME_PROJECTS.filter((project) => matchesProject(project, { q: 'no such project' })).length, 0)
  assert.deepEqual(RESUME_PROJECTS.filter((project) => matchesProject(project, { q: '', technology: '', status: '' })), [...RESUME_PROJECTS])
})

test('contribution project filter retains repeated PRs and search narrows them', () => {
  const screenpipe = CONTRIBUTIONS.filter((contribution) => matchesContribution(contribution, { project: 'Screenpipe' }))
  assert.deepEqual(screenpipe.map((contribution) => contribution.url), [
    'https://github.com/screenpipe/screenpipe/pull/5114',
    'https://github.com/screenpipe/screenpipe/pull/4876',
  ])
  assert.deepEqual(screenpipe.filter((contribution) => matchesContribution(contribution, { project: 'Screenpipe', q: '  #5114 ' })).map((contribution) => contribution.label), ['PR #5114'])
  assert.deepEqual(CONTRIBUTIONS.filter((contribution) => matchesContribution(contribution, { q: 'no such contribution' })), [])
  assert.deepEqual(CONTRIBUTIONS.filter((contribution) => matchesContribution(contribution, { q: '', project: '' })), [...CONTRIBUTIONS])
})
