// Public pages opt in by loading this companion to re8ch-footer and re8ch-navigator.
(() => {
  const brands = {
    're8ch.com':'RE8CH','www.re8ch.com':'RE8CH','2wood.cn':'2wood','blog.2wood.cn':'2wood',
    'phonaid.com':'Phonaid','pilrs.org':'Pillars Cloud','cluster.re8ch.com':'Pillars Cloud',
    'srn.observer':'Siren','observable.re8ch.com':'Siren','stsil.com':'Strata Silica',
    'image.re8ch.com':'Strata Silica','8i.fyi':'8i','bzops.net':'biziops',
    'advfab.org':'Advanced Fabrics','amocls.org':'Among Clusters','pbedge.org':'Public Edge','bifurc.org':'Bifurcate'
  };
  const site = location.hostname;
  if (!Object.hasOwn(brands,site) || !window.HTMLDialogElement || document.querySelector('re8ch-contact')) return;
  const brand = brands[site];
  const zh = /^zh/i.test(document.documentElement.lang) || /^\/(updates\/)?zh(-\w+)?\//i.test(location.pathname);
  const t = (en,cn) => zh ? cn : en;
  const useCases = {
    'Pillars Cloud': t('How many clusters do you manage, and where do deployments get stuck?', '你管理多少个集群？部署时遇到了什么问题？'),
    'Siren': t('Which service needs monitoring? What incident would you like to catch earlier?', '你需要监控什么服务？希望更早发现哪类故障？'),
    'Strata Silica': t('What do you store, how much, and how do people access it?', '你存储哪类数据？容量和访问方式如何？')
  };
  const intents = {inquiry:t('General inquiry','一般咨询'),demo:t('Request a demo','预约演示'),trial:t('Request a trial','申请试用'),quote:t('Request a quote','获取报价')};
  const requested = new URLSearchParams(location.search).get('contact');
  const salesMode = key => Object.hasOwn(useCases,brand) && Object.hasOwn(intents,key);
  const labels = {contact:t('Contact us','咨询'),feedback:t('Feedback','反馈')};
  const host = document.createElement('re8ch-contact');
  document.body.append(host);
  const root = host.attachShadow({mode:'open'});
  root.innerHTML = `<style>
    :host{font:normal 15px/1.45 system-ui,sans-serif;letter-spacing:normal;text-align:start;color-scheme:light}
    *{box-sizing:border-box}
    button,input,textarea{font:inherit;color:inherit}
    button{border:0;cursor:pointer;background:none;border-radius:12px;padding:10px 14px;font-weight:600}
    button:disabled{opacity:.6;cursor:wait}
    button:hover{filter:brightness(.92)}
    :focus-visible{outline:3px solid #6899ff;outline-offset:2px}
    #launch{position:fixed;right:18px;bottom:calc(18px + env(safe-area-inset-bottom));z-index:2147483000;
      border:1px solid #ffffff38;background:#182127;color:white;border-radius:50px;display:flex;align-items:center;gap:8px;box-shadow:0 6px 22px #10182826}
    dialog{position:fixed;inset:auto 18px 18px auto;width:min(412px,calc(100vw - 24px));max-width:none;max-height:calc(100dvh - 36px);
      margin:0;padding:22px;border:1px solid #80808038;border-radius:22px;color:#172127;background:#fff;box-shadow:0 16px 70px #0c172833;overscroll-behavior:contain}
    dialog::backdrop{background:#10152235}
    header,nav,.check{display:flex;align-items:center;gap:8px}
    header{justify-content:space-between;font-size:19px;font-weight:700}
    #close{font-size:22px;line-height:1;padding:7px 11px;background:#8881}
    nav{background:#80808015;border-radius:14px;padding:4px;margin:14px 0}
    nav button{flex:1;padding:8px}
    [aria-pressed=true]{background:#fff;color:#172127;box-shadow:0 1px 4px #14243920}
    [hidden]{display:none!important}
    label{display:block;font-weight:600;margin:12px 0}
    input:not([type=checkbox]),textarea{display:block;border:1px solid #8893a377;background:transparent;border-radius:11px;width:100%;padding:10px;margin-top:5px;font-size:16px;font-weight:400}
    select{font:inherit;color:inherit;border:1px solid #8893a377;background:transparent;border-radius:11px;padding:10px;width:100%;margin-top:5px;font-size:16px}
    select option{background:Canvas;color:CanvasText}
    textarea{resize:vertical}
    .check,small,#status{font-size:13px;font-weight:400}
    .check{align-items:flex-start}
    input[type=checkbox]{flex:none;width:18px;height:18px;margin:1px 0}
    #send{width:100%;background:#16242d;color:white;padding:13px}
    a{color:inherit}small{display:block;margin-top:10px}#status:empty{display:none}
    @media(prefers-color-scheme:dark){dialog{background:#181c22;color:#f5f6fa;color-scheme:dark}#send,#launch{background:#eef3f8;color:#182127}}
    @media(max-width:520px){dialog{inset:auto 12px max(12px,env(safe-area-inset-bottom)) 12px;padding:16px;max-height:calc(100dvh - 48px)}}
  </style>
  <button id="launch" aria-haspopup="dialog"><svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M4 17a3 3 0 0 1-2-3V7a4 4 0 0 1 4-4h12a4 4 0 0 1 4 4v7a4 4 0 0 1-4 4h-7l-6 4v-5Z"/><path d="M7 9h10M7 13h6"/></svg>${labels.contact}</button>
  <dialog aria-labelledby="brand">
    <header><span id="brand">${brand}</span><button id="close" aria-label="${t('Close','关闭')}">×</button></header>
    <nav><button id="contact">${labels.contact}</button><button id="feedback">${labels.feedback}</button></nav>
    <form method="dialog" class="ph-no-capture">
      <label>${t('Reply email','回复邮箱')}<input type="email" required autocomplete="email" maxlength="254" name="email"></label>
      <label id="reason" hidden>${t('What do you need?','咨询类型')}<select id="intent">${Object.entries(intents).map(([v,l])=>`<option value="${v}">${l}</option>`).join('')}</select></label>
      <label><span id="prompt"></span><textarea rows="3" required minlength="3" maxlength="2900" name="message"></textarea></label>
      <small>${t('Leave out passwords, keys and sensitive data.','请勿填写密码、密钥或敏感信息。')}</small>
      <label class="check"><input type="checkbox" required name="consent" value="yes">${t('I agree to store my email, message and source page in HubSpot for follow-up only. No marketing.','同意将邮箱、内容和来源页保存到 HubSpot，仅用于本次跟进，不订阅营销邮件。')}</label>
      <button id="send" type="submit"></button>
    </form>
    <p role="status" id="status"></p>
    <small><a href="mailto:contact@re8ch.com">contact@re8ch.com</a> · <a target="_blank" rel="noopener" href="https://re8ch.com/${zh?'zh-CN':'en'}/privacy/">${t('Privacy','隐私政策')}</a></small>
  </dialog>`;
  const el = name => root.querySelector(name);
  const dialog = el('dialog'), form = el('form'), send = el('#send');
  let topic, previous, pending=false;
  const valid = mode => Object.hasOwn(labels,mode);
  const intent = el('#intent');
  function updateIntent(){
    const sales = topic==='contact' && salesMode(intent.value);
    el('#reason').hidden = !sales;
    if (sales && intent.value!=='inquiry') {
      const time = intent.value==='demo' ? t(' Include your time zone and preferred time.',' 请注明时区和方便的时间。') : '';
      el('#prompt').textContent = useCases[brand] + time;
      send.textContent = intents[intent.value];
    } else {
      el('#prompt').textContent = topic==='contact' ? t('How can we help?','你希望解决什么问题？') : t('What could we improve?','哪里需要改进？');
      send.textContent = topic==='contact' ? t('Send inquiry','发送咨询') : t('Send feedback','提交反馈');
    }
  }
  intent.onchange = updateIntent;
  function sync() {
    const mode = location.hash.slice(1);
    if (!valid(mode) && !salesMode(mode)) { dialog.close(); return; }
    topic = salesMode(mode) ? 'contact' : mode;
    if (salesMode(mode)) intent.value=mode;
    for (const key in labels) el('#'+key).setAttribute('aria-pressed',String(topic===key));
    updateIntent();
    if (!dialog.open) dialog.showModal();
  }
  function open(mode) {
    if (pending) return;
    if (!dialog.open) previous = location.hash;
    history.replaceState(history.state,'',location.pathname+location.search+'#'+mode);
    sync();
  }
  dialog.onclose = () => {
    if (valid(location.hash.slice(1)) || salesMode(location.hash.slice(1))) history.replaceState(history.state,'',location.pathname+location.search+(previous||''));
    if (!pending) {form.reset();form.hidden=false;el('#status').textContent='';}
  };
  el('#close').onclick = () => dialog.close();
  el('#launch').onclick = () => open('contact');
  for (const key in labels) el('#'+key).onclick = () => open(key);
  window.addEventListener('hashchange',sync);
  document.addEventListener('click', event => {
    if (event.defaultPrevented || event.button || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
    const a = event.composedPath().find(x=>x instanceof HTMLAnchorElement);
    if (!a || !a.href) return;
    const url = new URL(a.href);
    if (url.origin==='https://re8ch.com' && url.pathname==='/inquire' && brands[url.searchParams.get('site')]===brand) {
      event.preventDefault();open('contact');
    }
  },true);
  form.onsubmit = async event => {
    event.preventDefault();
    if (pending) return;
    pending=send.disabled=true;
    const status = el('#status');
    status.textContent=t('Sending…','发送中…');
    try {
      const body = new URLSearchParams(new FormData(form));
      body.set('topic',topic);
      if (topic==='contact' && salesMode(intent.value) && intent.value!=='inquiry') {
        body.set('message','['+brand+' / '+intent.value+'] '+body.get('message'));
      }
      const params = new URLSearchParams({card:'1',site,page:location.pathname});
      const result = await fetch('https://re8ch.com/inquire?'+params,{method:'POST',body,credentials:'omit',referrerPolicy:'origin',redirect:'error',signal:AbortSignal.timeout(15000)});
      if (result.status!==204) throw Error();
      form.reset();
      form.hidden=true;
      status.textContent=t('Received. We’ll reply by email.','已收到，我们会通过邮件回复。');
    } catch {
      status.textContent=t('Delivery unconfirmed. Check your email address or use the email link below.','未能确认收件，请检查邮箱格式，或用下方邮箱联系。');
    } finally {
      pending=send.disabled=false;
      if (!dialog.open) {form.reset();form.hidden=false;status.textContent='';}
    }
  };
  function enhance() {
    for (const footer of document.querySelectorAll('re8ch-footer .re8ch-footer__inner,footer.muxi-footer')) {
      if (footer.querySelector('[data-contact-links]')) continue;
      const row = document.createElement('div');
      row.dataset.contactLinks='';
      row.style.cssText='display:flex;gap:1.25rem;flex-wrap:wrap;padding:12px 0;align-items:center;font-size:15px';
      for (const key in labels) {
        const link = document.createElement('a');
        link.href='#'+key; link.textContent=labels[key]; link.style.cssText='color:inherit;text-decoration:underline;text-underline-offset:4px';
        row.append(link);
      }
      footer.prepend(row);
    }
    for (const nav of document.querySelectorAll('re8ch-navigator')) {
      const mode = nav.getAttribute('contact-action') || 'contact';
      if (mode==='off') continue;
      let actions;
      try {actions=JSON.parse(nav.getAttribute('extra-actions')||'[]');}catch{continue;}
      if (!Array.isArray(actions)) continue;
      const href = mode==='tickets' ? nav.getAttribute('tickets-href') : valid(mode) ? '#'+mode : '';
      if (!href || (mode==='tickets' && !/^https:\/\//.test(href))) continue;
      if (actions.some(a=>a?.href===href || (mode==='contact' && a?.href?.startsWith('https://re8ch.com/inquire?')))) continue;
      actions.unshift({label:labels[mode] || t('My tickets','我的工单'),href});
      nav.setAttribute('extra-actions',JSON.stringify(actions));
    }
  }
  const observer = new MutationObserver(records=>{
    if (records.some(r=>r.target.matches?.('re8ch-footer') || [...r.addedNodes].some(x=>x.matches?.('re8ch-navigator,re8ch-footer,.muxi-footer') || x.querySelector?.('re8ch-navigator,re8ch-footer,.muxi-footer')))) enhance();
  });
  observer.observe(document.body,{childList:true,subtree:true});
  enhance();
  if (!location.hash && salesMode(requested)) open(requested);
  else sync();
})();
