import assert from 'node:assert/strict';import {storyOwnsInput,inputBlocked} from './story-input.mjs';
const rect={top:210,bottom:850};
assert(storyOwnsInput(rect,720,false,false)); // scene visible beneath the header
assert(storyOwnsInput({top:0,bottom:650},720,false,false));
assert(!storyOwnsInput(rect,720,true,false)); // explicit exit restores native scrolling
assert(!storyOwnsInput({top:-650,bottom:0},720,false,false));
assert(!storyOwnsInput(rect,720,false,true));
assert(!inputBlocked({closest:()=>null}));assert(inputBlocked({closest:()=>({})}));
console.log('PASS viewport-based input, header entry, exit, offscreen, form exclusion');
