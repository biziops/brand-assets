import { readFileSync } from 'node:fs';
import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';

const source = readFileSync(new URL('../dist/contact/v1/card.js',import.meta.url),'utf8');
const locales = 'en zh-CN zh-TW ja ko es pt-BR fr de it nl pl ru uk ar he fa ur hi bn tr id ms vi th fil sw'.split(' ');
const products = ['www.re8ch.com','pilrs.org','srn.observer','stsil.com','8i.fyi','bzops.net',
  'phonaid.com','advfab.org','amocls.org','pbedge.org','bifurc.org'];

function render(hostname,lang,hash) {
  const nodes = {};
  const root = {querySelector(key) {
    return nodes[key] ??= {value:'inquiry',setAttribute(){},showModal(){this.open=true},close(){this.open=false}};
  }};
  const host = {attachShadow:()=>root};
  const document = {documentElement:{lang},body:{append(){}},createElement:()=>host,
    querySelector(){},querySelectorAll:()=>[],addEventListener(){}};
  vm.runInNewContext(source,{document,location:{hostname,hash,pathname:'/'+lang+'/',search:''},
    window:{HTMLDialogElement:true,addEventListener(){}},URLSearchParams,MutationObserver:class{observe(){}}});
  return {host,root,nodes};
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
