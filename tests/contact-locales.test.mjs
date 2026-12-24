import { readFileSync } from 'node:fs';
import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';

const source = readFileSync(new URL('../dist/contact/v1/card.js',import.meta.url),'utf8');
const locales = 'en zh-CN zh-TW ja ko es pt-BR fr de it nl pl ru uk ar he fa ur hi bn tr id ms vi th fil sw'.split(' ');
const products = ['aesthete.re8ch.com','anycam.re8ch.com','anysiteonearth.re8ch.com','compocv.re8ch.com','ledger.re8ch.com','www.re8ch.com','pilrs.org','srn.observer','stsil.com','8i.fyi','bzops.net',
  'phonaid.com','advfab.org','amocls.org','pbedge.org','bifurc.org'];

function render(hostname,lang,hash,status=204,src='https://brand-assets.re8ch.com/dist/contact/v1/card.js') {
  const events=[];
  const nodes = {};
  const root = {querySelector(key) {
    return nodes[key] ??= {value:'inquiry',reset(){},setAttribute(){},showModal(){this.open=true},close(){this.open=false}};
  }};
  const host = {attachShadow:()=>root};
  const document = {currentScript:{src},dispatchEvent:e=>events.push(e.detail),documentElement:{lang},body:{append(){}},createElement:()=>host,
    querySelector(){},querySelectorAll:()=>[],addEventListener(){}};
  vm.runInNewContext(source,{document,crypto:globalThis.crypto,CustomEvent:class{constructor(_,init){this.detail=init.detail}},
    FormData:class extends URLSearchParams{constructor(){super({email:'re8ch-qa-abc@example.com',message:'private'})}},
    AbortSignal,URL,fetch:typeof status==='function'?status:async()=>({status}),location:{hostname,hash,pathname:'/'+lang+'/',search:''},
    window:{HTMLDialogElement:true,addEventListener(){}},URLSearchParams,MutationObserver:class{observe(){}}});
  return {host,root,nodes,events};
}
test('All supported languages have complete consent and request text',()=>{
  const actions=new Set();
  for(const lang of locales){
    const {root,host,nodes}=render('phonaid.com',lang,'#demo');
    assert.equal(host.lang,lang);
    assert.equal(host.dir,['he','fa','ar','ur'].includes(lang)?'rtl':'ltr');
    assert.doesNotMatch(root.innerHTML,/undefined|\$\{/);
    assert.match(root.innerHTML,/required name="consent".*HubSpot/);
    assert.equal(nodes.dialog.open,true);
    actions.add(nodes['#send'].textContent);
  }
  assert.ok(actions.size>=25);
});
test('Sales links open the intended request without changing feedback and editorial pages',()=>{
  for(const site of products) for(const key of ['demo','trial','quote']){
    const {nodes}=render(site,'zh-CN','#'+key);
    assert.equal(nodes['#intent'].value,key);
    assert.equal(nodes['#reason'].hidden,false);
    assert.equal(nodes.dialog.open,true);
  }
  assert.equal(render('2wood.cn','en','#demo').nodes.dialog.open,false);
  assert.equal(render('8i.fyi','en','#feedback').nodes['#reason'].hidden,true);
});
test('quote delivery emits only allowlisted data and recognizes QA',async()=>{
  for(const status of [204,503]){
    const {nodes,events}=render('pilrs.org','zh-CN','#quote',status);
    await nodes.form.onsubmit({preventDefault(){}});
    assert.deepEqual(JSON.parse(JSON.stringify(events)),[
      {event:'inquiry_opened',intent:'quote',is_test:null},
      {event:status===204?'inquiry_accepted':'inquiry_submit_failed',intent:'quote',is_test:true},
    ]);
    if(status===204){
      const ref=render('pilrs.org','zh-CN','#quote',async()=>({status:204,headers:new Headers({'x-re8ch-inquiry-ref':'0123456789abcdef'})}));
      await ref.nodes.form.onsubmit({preventDefault(){}});
      assert.equal(ref.events.at(-1).ref,'0123456789abcdef');
    }
  }
});

test('offer separate measurement only on the global CDN and avoid duplicate Pillars signals',()=>{
  const form=(host,src)=>render(host,'en','#quote',204,src).root.innerHTML;
  assert.match(form('ledger.re8ch.com'),/name="measure"/);
  assert.doesNotMatch(form('pilrs.org'),/name="measure"/);
  assert.doesNotMatch(form('anycam.re8ch.com','https://zh-brand-assets.re8ch.com/dist/contact/v1/card.js'),/name="measure"/);
});
test('support is pilot-only and emits only its reference, never support text',async()=>{
  for(const site of ['pilrs.org','srn.observer','stsil.com'])for(const status of [204,503]){
    const {nodes,events}=render(site,'zh-CN','#support',status);
    assert.equal(nodes.dialog.open,true);
    nodes['#score']={value:'5'};
    await nodes.form.onsubmit({preventDefault(){}});
    assert.deepEqual(events.map(e=>e.event),['support_opened',status===204?'support_received':'support_submit_failed']);
    assert.doesNotMatch(JSON.stringify(events),/private|@/);
    const shown=nodes['#status'].textContent.match(/#([a-f0-9]{16})/)[1];
    assert.equal(events[0].ref,undefined);
    assert.equal(events[1].ref,shown);
  }
  assert.equal(render('8i.fyi','en','#support').nodes.dialog.open,false);
});
test('retry reuses a reference only for the unchanged support attempt',async()=>{
  for(const site of ['pilrs.org','srn.observer','stsil.com']){
    const refs=[];
    const {nodes}=render(site,'en','#support',async(_,options)=>{
      refs.push(options.body.get('ref'));
      if(refs.length===1)throw Error('timeout');
      return {status:refs.length===2?503:204};
    });
    nodes['#score']={value:''};
    const send=()=>nodes.form.onsubmit({preventDefault(){}});
    await send();
    assert.match(refs[0],/^[a-f0-9]{16}$/);
    assert.ok(nodes['#status'].textContent.endsWith(refs[0]));
    await send();
    assert.equal(refs[0],refs[1]);
    nodes.form.oninput({target:{name:'message'}});
    await send();
    assert.notEqual(refs[1],refs[2]);
    await send();
    assert.notEqual(refs[2],refs[3]);
  }
});

function enhanced(slot, actions = '[]') {
  const make = () => ({dataset:{},style:{},links:[],append(link){this.links.push(link)}});
  const target = make();
  const prepended = [];
  const footer = {querySelector:key=>key==='[data-contact-slot]' && slot ? target : null,prepend:row=>prepended.push(row)};
  const attributes = {'extra-actions':actions};
  const nav = {getAttribute:key=>attributes[key] ?? null,setAttribute(key,value){attributes[key]=value}};
  const root = {querySelector:()=>({setAttribute(){},close(){}})};
  const document = {currentScript:null,documentElement:{lang:'en'},body:{append(){}},querySelector(){},addEventListener(){},
    createElement:tag=>tag==='re8ch-contact' ? {attachShadow:()=>root} : make(),
    querySelectorAll:key=>key==='re8ch-navigator' ? [nav] : [footer]};
  vm.runInNewContext(source,{document,URL,URLSearchParams,location:{hostname:'stsil.com',hash:'',pathname:'/en/',search:''},
    window:{HTMLDialogElement:true,addEventListener(){}},MutationObserver:class{observe(){}}});
  return {target,prepended,actions:JSON.parse(attributes['extra-actions'])};
}
test('footer offers one presales entry, with and without a contact slot',()=>{
  const hrefs = ['#contact','#support','#feedback'];
  const current = enhanced(true);
  assert.deepEqual(current.target.links.map(link=>link.href),hrefs);
  assert.equal(current.prepended.length,0);
  const pinned = enhanced(false);
  assert.deepEqual(pinned.prepended[0].links.map(link=>link.href),hrefs);
});
test('navigator offers the demo and support, and keeps a site-owned inquiry link',()=>{
  assert.deepEqual(enhanced(true).actions.map(action=>action.href),['#demo','#support']);
  const own = 'https://re8ch.com/inquire?site=stsil.com&page=/en/&intent=demo';
  assert.deepEqual(enhanced(true,JSON.stringify([{label:'Book a demo',href:own}])).actions.map(action=>action.href),['#support',own]);
});
