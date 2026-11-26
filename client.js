/**
 * Browser half of the MCP tools panel: a left-sidebar entry and the page it
 * opens, listing every MCP client connection this profile mounts and offering
 * one switch per connection.
 *
 * The switches read and write Loader entries through the profile's own
 * plugin-manager Remote. The panel mounts no MCP server, defines no tool and
 * stores no state of its own: the profile patch stays the single source of
 * truth, so what the page shows is what later sessions compose.
 */
window.__ModuleLoader__.load({
  id: 'dsh-mcp-tools-panel',
  factory(require) {
    const React = require('react')
    const h = React.createElement

    const PACKAGE = 'dsh-mcp-tools-panel'
    const NS = 'mcpToolsPanel'
    /** Panel id shared by the sidebar entry and the keyed `main` page. */
    const PANEL_ID = PACKAGE + ':servers'
    /** Plugin package whose rows mount MCP servers. */
    const MCP_CLIENT_MODULE = '@deepseek-ai/dsh-mcp-client'

    const CSS = `
.mcp-tools-page {
  display: flex;
  flex-direction: column;
  box-sizing: border-box;
  height: 100%;
  padding: 0 clamp(24px, 4vw, 48px) 48px;
  overflow-y: auto;
  color: var(--dsw-alias-label-primary);
}
.mcp-tools-inner {
  display: flex;
  flex-direction: column;
  gap: 24px;
  width: 100%;
  max-width: 960px;
  margin: 0 auto;
}
.mcp-tools-head { padding-top: 28px; }
[data-platform='darwin'] .mcp-tools-head {
  padding-top: calc(28px + var(--dsh-frame-top-clearance, 0px));
}
.mcp-tools-title {
  margin: 0;
  font-size: 20px;
  font-weight: 500;
  line-height: 28px;
}
.mcp-tools-intro {
  margin: 4px 0 0;
  font-size: 13px;
  line-height: 20px;
  color: var(--dsw-alias-label-secondary);
}
.mcp-tools-summary {
  margin: 12px 0 0;
  font-size: 12px;
  line-height: 18px;
  color: var(--dsw-alias-label-tertiary);
}
.mcp-tools-card {
  display: flex;
  flex-direction: column;
  border: 0.5px solid var(--dsw-alias-border-l2);
  border-radius: 12px;
  background: var(--dsw-alias-bg-layer-1);
  overflow: hidden;
}
.mcp-tools-row {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 16px 18px;
}
.mcp-tools-row + .mcp-tools-row { border-top: 0.5px solid var(--dsw-alias-border-l2); }
.mcp-tools-main {
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
  flex: 1 1 auto;
}
.mcp-tools-row-title {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 14px;
  font-weight: 500;
  line-height: 22px;
}
.mcp-tools-row-desc {
  margin: 0;
  font-size: 12px;
  line-height: 18px;
  color: var(--dsw-alias-label-secondary);
  overflow-wrap: anywhere;
}
.mcp-tools-control {
  display: flex;
  align-items: center;
  gap: 10px;
  flex: 0 0 auto;
}
.mcp-tools-badge {
  font-size: 12px;
  line-height: 18px;
  color: var(--dsw-alias-label-tertiary);
}
.mcp-tools-badge[data-on='true'] { color: var(--dsw-alias-label-primary); }
.mcp-tools-switch {
  position: relative;
  width: 40px;
  height: 24px;
  padding: 0;
  border: none;
  border-radius: 12px;
  background: var(--dsw-alias-bg-layer-3);
  cursor: pointer;
  transition: background 0.16s ease;
}
.mcp-tools-switch[aria-checked='true'] { background: var(--dsw-alias-label-primary); }
.mcp-tools-switch:disabled { cursor: default; opacity: 0.5; }
.mcp-tools-thumb {
  position: absolute;
  top: 3px;
  left: 3px;
  width: 18px;
  height: 18px;
  border-radius: 50%;
  background: var(--dsw-alias-bg-layer-1);
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.2);
  transition: transform 0.16s ease;
}
.mcp-tools-switch[aria-checked='true'] .mcp-tools-thumb { transform: translateX(16px); }
.mcp-tools-busy {
  font-size: 12px;
  color: var(--dsw-alias-label-tertiary);
}
.mcp-tools-status {
  margin: 0;
  padding: 16px 18px;
  font-size: 13px;
  line-height: 20px;
  color: var(--dsw-alias-label-secondary);
}
.mcp-tools-error {
  display: flex;
  flex-direction: column;
  gap: 10px;
  align-items: flex-start;
  padding: 16px 18px;
}
.mcp-tools-button {
  padding: 5px 14px;
  border: 0.5px solid var(--dsw-alias-border-l2);
  border-radius: 7px;
  background: var(--dsw-alias-bg-layer-2);
  color: var(--dsw-alias-label-primary);
  font-size: 13px;
  cursor: pointer;
}
.mcp-tools-notice {
  margin: 0;
  padding: 10px 18px 14px;
  font-size: 12px;
  line-height: 18px;
  color: var(--dsw-alias-label-secondary);
}
.mcp-tools-notice[data-tone='error'] { color: #c2352b; }
.mcp-tools-note {
  margin: 0;
  padding: 0 18px 16px;
  font-size: 12px;
  line-height: 18px;
  color: var(--dsw-alias-label-tertiary);
}
`

    const en = {
      panel: 'MCP tools',
      pageTitle: 'MCP servers',
      pageIntro: 'Manage every MCP connection in this profile. A switch applies to later sessions.',
      summary: '{total} connections, {enabled} switched on.',
      empty: 'This profile mounts no MCP client, so there is nothing to switch.',
      emptyHint: 'Add an MCP server entry to the profile patch to see it here.',
      stateOn: 'On',
      stateOff: 'Off',
      toggleLabel: 'Enable {name}',
      entryLabel: 'Entry',
      moduleLabel: 'Module',
      loading: 'Reading MCP connections…',
      errorTitle: 'Could not read the MCP connections.',
      retry: 'Retry',
      readOnlyManagement: 'Managed by DSH, cannot be switched here.',
      readOnlyUnaddressable: 'Its configuration row cannot be located, so it cannot be switched here.',
      readOnlyOther: 'Cannot be switched here ({reason}).',
      noticeApplied: 'Saved. Later sessions use the new setting.',
      noticeRestart: 'Saved. Restart Harness for it to take effect.',
      noticeOverridden: 'Saved, but a higher-priority configuration still decides this entry.',
      noticeCancelled: 'The change was cancelled.',
      noticeFailedDetail: 'Could not change the setting: {reason}',
      unknownReason: 'unknown reason',
      busy: 'Applying…',
    }

    const zh = {
      panel: 'MCP 工具',
      pageTitle: 'MCP 服务器',
      pageIntro: '管理当前 profile 里的所有 MCP 连接。开关对后续会话生效。',
      summary: '共 {total} 个连接，{enabled} 个已开启。',
      empty: '当前 profile 没有挂载任何 MCP 客户端，因此没有可切换的内容。',
      emptyHint: '在 profile 配置里加入 MCP 服务器条目后，它会出现在这里。',
      stateOn: '已开启',
      stateOff: '已关闭',
      toggleLabel: '启用 {name}',
      entryLabel: '条目',
      moduleLabel: '模块',
      loading: '正在读取 MCP 连接…',
      errorTitle: '无法读取 MCP 连接。',
      retry: '重试',
      readOnlyManagement: '该条目由 DSH 管理，无法在这里切换。',
      readOnlyUnaddressable: '无法定位该条目对应的配置行，因此无法在这里切换。',
      readOnlyOther: '该条目无法在这里切换（{reason}）。',
      noticeApplied: '已保存，后续会话按新设置执行。',
      noticeRestart: '已保存，重启 Harness 后生效。',
      noticeOverridden: '已保存，但更高优先级的配置仍决定这一条目。',
      noticeCancelled: '更改已取消。',
      noticeFailedDetail: '无法更改该设置：{reason}',
      unknownReason: '未知原因',
      busy: '正在应用…',
    }

    /** Human-readable failure text from a Remote answer, never a raw object. */
    function reasonOf(answer) {
      if (!answer || !answer.error) return 'unknown'
      return answer.error.message || answer.error.diagnostic || answer.error.code || 'unknown'
    }

    /** Human-readable failure text from a thrown transport error. */
    function messageOf(error) {
      if (error === undefined || error === null) return 'unknown'
      return error.message || String(error)
    }

    /** Map one plugin-manager ChangeResult answer onto the notice the page shows. */
    function noticeOf(answer, tr) {
      const application = answer && answer.application
      if (application === 'applied') return { tone: 'ok', text: tr('noticeApplied') }
      if (application === 'restart-required') return { tone: 'ok', text: tr('noticeRestart') }
      if (application === 'overridden') return { tone: 'ok', text: tr('noticeOverridden') }
      if (application === 'cancelled') return { tone: 'ok', text: tr('noticeCancelled') }
      return { tone: 'error', text: tr('noticeFailedDetail', { reason: reasonOf(answer) || tr('unknownReason') }) }
    }

    /** Sidebar entry icon: a server rack. */
    function McpPanelIcon(props) {
      const size = props && props.size ? props.size : 18
      return h('svg', {
        width: size,
        height: size,
        viewBox: '0 0 24 24',
        fill: 'none',
        'aria-hidden': true,
        focusable: false,
      },
      h('rect', {
        x: 3.5, y: 4, width: 17, height: 6.4, rx: 2,
        stroke: 'currentColor', strokeWidth: 1.6,
      }),
      h('rect', {
        x: 3.5, y: 13.6, width: 17, height: 6.4, rx: 2,
        stroke: 'currentColor', strokeWidth: 1.6,
      }),
      h('circle', { cx: 7.6, cy: 7.2, r: 1.15, fill: 'currentColor' }),
      h('circle', { cx: 7.6, cy: 16.8, r: 1.15, fill: 'currentColor' }))
    }

    /** One connection row: name, module, live state and its switch. */
    function ConnectionRow(props) {
      const tr = props.tr
      const row = props.row
      const busy = props.busy
      const onToggle = props.onToggle
      const enabled = row.enabled === true
      const readOnly = row.readOnlyReason
      const canToggle = readOnly === undefined && !busy
      const name = row.patchId || String(row.entryId || '')

      return h('div', { className: 'mcp-tools-row', 'aria-busy': busy ? 'true' : 'false' },
        h('div', { className: 'mcp-tools-main' },
          h('div', { className: 'mcp-tools-row-title' }, name),
          h('p', { className: 'mcp-tools-row-desc' },
            readOnly === undefined
              ? (row.moduleName || MCP_CLIENT_MODULE)
              : readOnly === 'management-required'
                ? tr('readOnlyManagement')
                : readOnly === 'unaddressable'
                  ? tr('readOnlyUnaddressable')
                  : tr('readOnlyOther', { reason: String(readOnly) }))),
        h('div', { className: 'mcp-tools-control' },
          h('span', { className: 'mcp-tools-badge', 'data-on': enabled ? 'true' : 'false' },
            tr(enabled ? 'stateOn' : 'stateOff')),
          h('button', {
            type: 'button',
            role: 'switch',
            'aria-checked': enabled,
            'aria-label': tr('toggleLabel', { name }),
            className: 'mcp-tools-switch',
            disabled: !canToggle,
            onClick: () => onToggle(row, !enabled),
          }, h('span', { className: 'mcp-tools-thumb', 'aria-hidden': 'true' })),
          busy ? h('span', { className: 'mcp-tools-busy', role: 'status' }, tr('busy')) : null))
    }

    /**
     * The MCP servers page. It reads the live profile rows on mount, and after
     * every switch it re-reads them so each badge and switch shows the saved
     * state rather than the requested one.
     */
    function McpToolsPage(props) {
      const tr = props.tr
      const remote = props.remote
      const [view, setView] = React.useState({
        phase: 'loading',
        rows: [],
        error: null,
        notice: null,
        busyEntry: null,
      })
      const alive = React.useRef(true)

      React.useEffect(() => () => { alive.current = false }, [])

      const reload = React.useCallback(async () => {
        let answer
        try {
          answer = await remote.pluginManager.listPlugins()
        } catch (error) {
          if (alive.current) setView(current => ({ ...current, phase: 'error', error: messageOf(error) }))
          return
        }
        if (!alive.current) return
        if (!answer || answer.ok !== true) {
          setView(current => ({ ...current, phase: 'error', error: reasonOf(answer) }))
          return
        }
        const all = Array.isArray(answer.value) ? answer.value : []
        const rows = all.filter(item => item && item.moduleName === MCP_CLIENT_MODULE)
        setView(current => ({
          ...current,
          phase: rows.length === 0 ? 'empty' : 'ready',
          rows,
          error: null,
        }))
      }, [remote])

      React.useEffect(() => { reload() }, [reload])

      const toggle = (row, next) => {
        if (view.busyEntry !== null || row === null || row.readOnlyReason !== undefined) return
        const entryId = row.entryId
        setView(current => ({ ...current, busyEntry: String(entryId), notice: null, error: null }))
        void (async () => {
          let answer
          try {
            answer = await remote.pluginManager.setPluginEnabled(entryId, next)
          } catch (error) {
            if (alive.current) {
              setView(current => ({
                ...current,
                busyEntry: null,
                notice: { tone: 'error', text: tr('noticeFailedDetail', { reason: messageOf(error) }) },
              }))
            }
            return
          }
          if (!alive.current) return
          const notice = noticeOf(answer, tr)
          setView(current => ({ ...current, busyEntry: null, notice }))
          await reload()
        })()
      }

      const enabledCount = view.rows.filter(row => row && row.enabled === true).length

      const summary = view.phase === 'ready'
        ? h('p', { className: 'mcp-tools-summary' },
          tr('summary', { total: view.rows.length, enabled: enabledCount }))
        : null

      const loading = view.phase === 'loading'
        ? h('p', { className: 'mcp-tools-status', role: 'status' }, tr('loading'))
        : null

      const errorBlock = view.phase === 'error'
        ? h('div', { className: 'mcp-tools-error', role: 'alert' },
          h('p', { className: 'mcp-tools-status' }, tr('errorTitle') + ' ' + (view.error || '')),
          h('button', {
            type: 'button',
            className: 'mcp-tools-button',
            onClick: () => {
              setView(current => ({ ...current, phase: 'loading', error: null }))
              void reload()
            },
          }, tr('retry')))
        : null

      const empty = view.phase === 'empty'
        ? h('div', null,
          h('p', { className: 'mcp-tools-status' }, tr('empty')),
          h('p', { className: 'mcp-tools-note' }, tr('emptyHint')))
        : null

      const rows = view.phase === 'ready'
        ? view.rows.map(row => h(ConnectionRow, {
          key: String(row.entryId),
          tr,
          row,
          busy: view.busyEntry === String(row.entryId),
          onToggle: toggle,
        }))
        : null

      const noticeLine = view.notice === null
        ? null
        : h('p', { className: 'mcp-tools-notice', 'data-tone': view.notice.tone, role: 'status' }, view.notice.text)

      return h('div', { className: 'mcp-tools-page' },
        h('div', { className: 'mcp-tools-inner' },
          h('header', { className: 'mcp-tools-head' },
            h('h1', { className: 'mcp-tools-title' }, tr('pageTitle')),
            h('p', { className: 'mcp-tools-intro' }, tr('pageIntro')),
            summary),
          h('section', { className: 'mcp-tools-card' },
            loading,
            errorBlock,
            empty,
            rows),
          noticeLine))
    }

    return {
      inject: ['slots', 'locale', 'remote', 'remote.pluginManager', 'layout'],
      apply(ctx) {
        ctx.effect(() => ctx.locale.register(NS, { en, zh }), 'mcp-tools-panel: locale')
        const tr = ctx.locale.bind(NS)

        ctx.effect(() => {
          if (typeof document === 'undefined') return () => {}
          const tag = document.createElement('style')
          tag.dataset.plugin = PACKAGE
          tag.textContent = CSS
          document.head.appendChild(tag)
          return () => { tag.remove() }
        }, 'mcp-tools-panel: styles')

        ctx.slots.inject('sidebar.panellist', () => ctx.slots.register({
          name: 'sidebar.panellist',
          id: PANEL_ID,
          order: 20,
          label: () => tr('panel'),
          locale: NS,
        }, McpPanelIcon))

        ctx.slots.inject('main', () => ctx.slots.register({
          name: 'main',
          key: PANEL_ID,
          locale: NS,
          inject: () => ({ tr, remote: ctx.remote }),
        }, McpToolsPage))

        ctx.effect(() => () => {
          try {
            const layout = ctx.get('layout')
            if (layout && layout.panelInfo.getSnapshot().activePanelId === PANEL_ID) layout.selectPanel(null)
          } catch (error) {
            // The layout may already be disposed while the Client unloads.
          }
        }, 'mcp-tools-panel: panel reset')
      },
    }
  },
})
