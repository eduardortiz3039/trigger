import {test} from 'node:test';import assert from 'node:assert/strict';import {choosePlan,allocate} from './adaptive.mjs';
const plans=[{name:'A',cents:600000},{name:'B',cents:400000}];
test('prioriza plan A',()=>assert.equal(choosePlan(plans,{a:300000,b:300000}).name,'A'));
test('alternativa cuando baja el presupuesto',()=>assert.equal(choosePlan(plans,{a:200000,b:200000}).name,'B'));
test('sin alternativa viable',()=>assert.equal(choosePlan(plans,{a:100}),null));
test('asignación no excede límites ni meta',()=>assert.deepEqual(allocate(400,{a:300,b:300}),[{name:'a',cents:300},{name:'b',cents:100}]));
