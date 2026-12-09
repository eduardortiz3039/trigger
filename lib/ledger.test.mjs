import {test} from 'node:test';import assert from 'node:assert/strict';import {debit,receive} from './ledger.mjs';
const w={accounts:[{type:'debit',enabled:true,cents:300},{type:'credit',enabled:true,cents:900},{type:'debit',enabled:true,cents:400}],incomes:[{date:'2026-12-22',cents:500}]};
test('debit splits across enabled cash accounts',()=>assert.deepEqual(debit(w,500).accounts.map(a=>a.cents),[0,900,200]));
test('insufficient funds do not mutate wallet',()=>{assert.throws(()=>debit(w,701));assert.equal(w.accounts[0].cents,300)});
test('income received only once',()=>{const r=receive(w,0,0);assert.equal(r.accounts[0].cents,800);assert.throws(()=>receive(r,0,0))});
