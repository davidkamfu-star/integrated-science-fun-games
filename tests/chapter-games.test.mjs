import test from 'node:test';
import assert from 'node:assert/strict';
import {units} from '../assets/fieldbook-data.js';
import {games} from '../arcade/catalog.js';
import {check, fresh, lamps, operate} from '../arcade/bench.js';

test('each textbook unit has three challenges, valid section references and two distinct exam questions', () => {
  assert.equal(games.length, units.length);
  for (const [index, game] of games.entries()) {
    const sections = new Set(units[index].missions.map(mission => mission.id));
    assert.equal(game.rounds.length, 3);
    for (const section of game.sections || [game.section]) assert.ok(sections.has(section), section);
    assert.equal(new Set(game.exams.map(exam => exam.question)).size, 2);
    for (const exam of game.exams) assert.equal(exam.marks.length, 2);
  }
});

test('a correct density needs mass and both water levels from this specimen', () => {
  const game = games.find(game => game.kind === 'density');
  for (const [index, round] of game.rounds.entries()) {
    const state = fresh(game.kind);
    const {mass, volume} = round.target;
    const evaluate = () => check(game, round, state, index, String(mass / volume));
    for (const action of ['weigh', 'start', 'immerse']) {
      assert.ok(evaluate());
      operate(game, round, state, action, index);
    }
    assert.equal(evaluate(), null);
    assert.ok(check(game, round, state, index, String(mass / (volume + round.target.start))));
  }
});

test('all series and parallel switch settings produce the expected lamp states', () => {
  for (const a of [false, true]) {
    for (const b of [false, true]) {
      assert.deepEqual(lamps({layout:'Parallel', a, b}), [a, b]);
      assert.deepEqual(lamps({layout:'Series', a, b}), [a && b, a && b]);
    }
  }
});
