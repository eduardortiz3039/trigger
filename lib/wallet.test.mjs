import {test} from 'node:test';import assert from 'node:assert/strict';import {recommend} from './wallet.mjs';
test('uses cash and future income, not credit',()=>assert.deepEqual(recommend([{paid:false,cents:100000}],[{enabled:true,type:'debit',cents:20000},{enabled:true,type:'credit',cents:90000}],[{date:'2026-12-22',cents:80000}],['2026-12-15','2026-12-22']),{rows:[{date:'2026-12-15',cents:20000},{date:'2026-12-22',cents:80000}],shortfall:0}));
test('reports shortfall',()=>assert.equal(recommend([{paid:false,cents:100}],[],[],['2026-12-15']).shortfall,100));
