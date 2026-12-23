import { expect, mock, test } from 'claude-code/testing'

const PANEL = {
  plugin: 'auto-modelo',
  component: 'Pane',
  requestId: 'auto-modelo',
  props: {
    title: 'Modelos en uso',
    isFocused: false,
    bodyColumns: 40,
    placement: 'dock',
    scroll: { offset: 0, bodyRows: 20 },
    view: {},
  },
} as const

test('el panel muestra el estado en cada superficie', async ($, on) => {
  mock.store(on)
  on('command.register', () => ({ value: { command: 'automodelo' } }))
  on('ui.open', () => ({ value: { isPlaced: true } }))
  on('session.start', (_, e) => ({ cwd: e.cwd }))

  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })

  for (const surface of ['terminal', 'desktop', 'vscode', 'mobile'] as const) {
    const ui = await $.ui.mount({ ...PANEL, surface })
    expect((await ui.find({ type: 'Text', text: /Auto-modelo/ }))?.text).toBe('Auto-modelo: esperando')
    expect((await ui.find({ type: 'Text', text: /en espera/ }))?.text).toBe('Nadie: en espera.')
    await ui.unmount()
  }
})

test('/automodelo fijo opus se refleja en el panel', async ($, on) => {
  mock.store(on)
  on('command.register', () => ({ value: { command: 'automodelo' } }))
  on('ui.open', () => ({ value: { isPlaced: true } }))
  on('session.start', (_, e) => ({ cwd: e.cwd }))

  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })
  const r = await $.command.run({ command: 'automodelo', args: 'fijo opus' })
  expect(r.text).toBe('Usando siempre Opus.')

  const ui = await $.ui.mount({ ...PANEL, surface: 'desktop' })
  expect((await ui.find({ type: 'Text', text: /Auto-modelo/ }))?.text).toBe('Auto-modelo: fijo en Opus')
  await ui.unmount()
})

test('pide el modelo por alias y muestra la versión real que respondió', async ($, on) => {
  mock.store(on)
  on('command.register', () => ({ value: { command: 'automodelo' } }))
  on('ui.open', () => ({ value: { isPlaced: true } }))
  on('session.start', (_, e) => ({ cwd: e.cwd }))
  const pedidos: string[] = []
  on('turn.step', async function* (_, e) {
    pedidos.push(e.model)
    return { turnId: e.turnId, index: e.index, answer: 'ok', toolUses: [], stopReason: 'end_turn' } as any
  })
  on('turn.complete', () => ({ text: 'ok' }) as any)

  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })
  for (const nivel of ['haiku', 'sonnet', 'opus']) {
    await $.command.run({ command: 'automodelo', args: 'fijo ' + nivel })
    for await (const _ of $.turn.step({ turnId: 't', index: 0, model: 'claude-sonnet-5-5', messageCount: 1 } as any)) { /* nada */ }
  }
  expect(pedidos).toEqual(['haiku', 'sonnet', 'opus'])

  await $.turn.complete({
    turnId: 't', reason: 'answer', answer: 'ok',
    usage: { model: 'claude-opus-5-6', input_tokens: 10, output_tokens: 5 },
  } as any)
  const ui = await $.ui.mount({ ...PANEL, surface: 'desktop' })
  expect(await ui.find({ type: 'Text', text: /Opus 5\.6/ })).toBeDefined()
  await ui.unmount()
})
