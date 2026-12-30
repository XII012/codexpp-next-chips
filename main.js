codexPlus.extension(ctx => {
  const hint = '【界面提示·续问】普通聊天请在最终回答末尾另起一段，按此格式输出一行纯文本：〔续问〕甲｜乙｜丙｜丁。把甲乙丙丁替换为用户可能接着发送的四条具体短句，每条不超过26字，不含敏感信息，不执行建议。严格格式、仅代码或用户不需要建议时省略。';
  ctx.intercept('codex/request', (v, next) => {
    const input = v.params?.input;
    if (!['turn/start','turn/steer'].includes(v.method) || !Array.isArray(input) || v.params.outputSchema) return next(v);
    const text = input.filter(x => x.type === 'text').map(x => x.text).join('').trim();
    if (!text || text.startsWith('/') || text.includes(hint) || /不要建议|只输出|仅输出|严格格式/.test(text)) return next(v);
    return next({...v, params: {...v.params, input: [...input, {type:'text', text:'\n\n'+hint, text_elements:[]}]}});
  });

  const hosts = new Set();
  const dismissed = new WeakSet();
  const style = document.createElement('style');
  style.dataset.codexPlusExt = 'next-chips';
  style.textContent = `
    [data-next-hidden],[data-markdown-copy="blank-lines"]:has(+ [data-next-hidden]){display:none!important}
    .next-chips:not(:empty){display:grid;gap:6px;padding:4px 10px 7px}
    .next-chips[inert]{visibility:hidden;pointer-events:none}
    .next-chips>div{display:flex;gap:6px;align-items:center;flex-wrap:wrap}
    .next-chips button{font:500 13px/1.45 system-ui;color:inherit;cursor:pointer;max-width:100%;overflow-wrap:anywhere;text-align:left;
      padding:5px 12px;border-radius:20px;border:1px solid color-mix(in srgb,currentColor 13%,transparent);
      background:color-mix(in srgb,currentColor 5%,transparent)}
    .next-chips button:disabled{cursor:default;opacity:.7}
    .next-chips button:enabled:is(:hover,:focus-visible){background:color-mix(in srgb,currentColor 13%,transparent)}
  `;
  document.head.append(style);
  ctx.on('dispose', () => {
    style.remove();
    document.querySelectorAll('[data-next-hidden]').forEach(e=>e.removeAttribute('data-next-hidden'));
  });
  function suggestions(p) {
    const line = p?.textContent.trim();
    if (!line?.startsWith('〔续问〕') || p.querySelector('a,code,img')) return [];
    const items = line.slice(4).split(/[｜|]/).map(s=>s.trim());
    return items.length === 4 && new Set(items).size === 4 && items.every(s=>s.length && s.length<=64 && !/[\r\n]/.test(s)) ? items : [];
  }
  // Keep the footer height stable so hiding the chips cannot scroll the chat back to the bottom.
  function syncScroll(box, root) {
    const away = root.scrollHeight - root.clientHeight - root.scrollTop > 2;
    if (box.inert !== away) box.inert = away;
  }
  function scan() {
    // Follow-ups can share a turn, including in cached chats without a mounted composer.
    for (const note of document.querySelectorAll('[data-turn-key] [data-markdown-text-tone="user-message"] > p:last-child:not([data-next-hidden])')) {
      if (note.textContent.trim() === hint) note.setAttribute('data-next-hidden','');
    }
    for (const box of hosts) {
      const root = box.closest('[data-mcp-app-scroll-host]');
      const editor = root?.querySelector('.ProseMirror[data-composer-markdown]');
      if (!root || !box.isConnected) continue;
      syncScroll(box, root);
      const turns = root.querySelectorAll('[data-turn-key]');
      let p, items = [];
      for (const turn of turns) {
        p = turn.querySelector('[data-final-response="true"] [data-markdown-text-style="assistant-message"] > p:last-child');
        items = suggestions(p);
        if (items.length && !p.hasAttribute('data-next-hidden')) p.setAttribute('data-next-hidden','');
      }
      const visible = items.length && editor && !dismissed.has(p);
      const hasDraft = !!editor?.textContent.trim();
      const key = visible ? JSON.stringify([items, hasDraft]) : '';
      if (box.dataset.items === key && box.source === p && box.editor === editor) continue;
      box.source = p;
      box.editor = editor;
      box.dataset.items = key;
      box.replaceChildren();
      if (!visible) continue;
      for (const [index,item] of items.entries()) {
        if (index % 2 === 0) box.append(document.createElement('div'));
        const button = document.createElement('button');
        button.type = 'button';
        button.disabled = hasDraft;
        button.textContent = item;
        button.onclick = () => {
          if (!button.isConnected || !p.isConnected || !editor.isConnected || editor.textContent.trim()) return;
          editor.focus();
          document.execCommand('insertText',false,item);
          scan();
        };
        box.lastElementChild.append(button);
      }
    }
  }
  ctx.registerSlot({slot:'composer.above',order:100,render({container}) {
    const box = document.createElement('div');
    box.dataset.codexPlusExt = 'next-chips';
    box.className = 'next-chips';
    container.append(box);
    hosts.add(box);
    scan();
    return () => { hosts.delete(box); box.remove(); };
  }});
  ctx.onScan(scan);
  ctx.listen(document,'scroll', e => {
    if (!e.target.matches?.('[data-mcp-app-scroll-host]')) return;
    for (const box of hosts) if (e.target.contains(box)) syncScroll(box, e.target);
  }, {capture:true, passive:true});
  ctx.listen(document,'visibilitychange',scan);
  ctx.listen(document,'input',scan);
  ctx.listen(document,'keydown',e=>{
    if (e.key !== 'Escape') return;
    for (const box of hosts) if (!box.inert && box.childElementCount && box.getClientRects().length) {
      if (box.source) dismissed.add(box.source);
    }
    scan();
  });
});
