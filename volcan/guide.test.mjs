import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';

const html=readFileSync(new URL('./index.html',import.meta.url),'utf8');
const script=html.split('<script>')[1].split('</script>')[0];
const years = html.match(/id="years".*?<\/div>/)[0];
const labels = [...years.matchAll(/<button>(\d+)<\/button>/g)].map(m => m[1]);

// Load the exact language tables and URL helpers used in the standalone guide.
const source = script.slice(script.indexOf('const ui='),script.indexOf('const byId=')) +
  script.slice(script.indexOf('const trailKeys='),script.indexOf('const phone=')) +
  '\n({ui,state,parseGuide,guideLink})';
const {ui,state,parseGuide,guideLink}=runInNewContext(source,{
  years:labels.map(textContent=>({textContent})),
  URL,URLSearchParams,location:{search:''}
});

test('every combination of view, date, trail and language survives a copied link',()=>{
  for(const lang of ['en','es'])for(const north of [true,false]){
    for(let year=0;year<4;year++)for(let trail=0;trail<3;trail++){
      Object.assign(state,{lang,north,year,trail});
      const url=new URL(guideLink());
      assert.equal(url.pathname,'/costa-rica-guest-tools/volcan/');
      assert.deepEqual(parseGuide(url.search),state);
    }
  }
});

test('unsupported parameters fall back to valid content and never propagate into a shared URL',()=>{
  const fallback=parseGuide('?lang=xx&view=side&year=2999&trail=unknown&name=example');
  assert.deepEqual({...fallback},{lang:'en',north:false,year:1,trail:0});
  Object.assign(state,fallback);
  assert.equal(new URL(guideLink()).search,'?year=1968&trail=lava');
});

test('all controls, field notes and host questions are available in both languages',()=>{
  assert.deepEqual(Object.keys(ui.en),Object.keys(ui.es));
  for(const t of Object.values(ui)){
    for(const [,key] of html.matchAll(/ data-t="([^"]+)"/g))assert.ok(t[key],key);
    assert.equal(t.events.length,labels.length);
    assert.equal(t.profiles.length,2);
    assert.equal(t.trails.length,3);
    for(const [name] of t.trails)assert.ok(t.message(name).includes(name));
  }
});
