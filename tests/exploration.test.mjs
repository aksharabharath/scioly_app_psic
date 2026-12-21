import test from 'node:test';
import assert from 'node:assert/strict';
import {contextFor, visualSpec} from '../exploration.mjs';

test('follow-ups keep only four recent turns and the current view', () => {
  const context=contextFor({history:Array.from({length:8},(_,i)=>({student:String(i),pip:'reply'})),view:'stomata'});
  assert.deepEqual(context.history.map(t=>t.student),['4','5','6','7']);
  assert.equal(context.currentView,'stomata');
});

test('a diagram accepts only bounded local geometry and valid edges', () => {
  const data=visualSpec({answer:'Air moves through the pore.',layout:'illustration',
    nodes:[{label:'Pore',detail:'Opening',pin:[110,90]},{label:'Air',detail:'Outside',pin:[110,30]}],
    shapes:[['oval',1,110,90,12,18],['oval',0,999,999,30,30],['unknown',1,0,0,4,4]],
    links:[[1,0,'enters'],[0,4,'invalid']]});
  assert.equal(data.layout,'illustration');
  assert.equal(data.shapes.length,1);
  assert.deepEqual(data.links,[[1,0,'enters']]);
  assert.equal(visualSpec({}),null);
});

import {drawing,treeScene,treeRequest} from '../exploration.mjs';

test('tree correction keeps the airway analogy and can switch to a literal tree', () => {
  const context = {currentView:'Alveolus as a Tree Tip',history:[]};
  const request = text => treeRequest(text,context,'anatomy-and-physiology-b');
  assert.equal(request('No. Can you start with the tree?'),'airways');
  assert.equal(request('i cant se hte tree lo'),'airways');
  assert.equal(request('Draw a real tree with roots'),'tree');
  assert.equal(request('Show me a family tree'),null);
  assert.equal(treeScene('airways').nodes.length,3);
});

test('curved paths preserve numeric geometry only', () => {
  const path = ['path',6,12,-1,'M12 13 Q20 30 40 70 C50 80 60 85 90 105'];
  assert.deepEqual(drawing([path]),[path]);
  assert.deepEqual(drawing([['path',1,3,0,'M30 50 Q400 500 80 90'],['path',1,2,0,'<svg/>'],['path',1,1,1,'M0 1 C1 2']]),[]);
});
