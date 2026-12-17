import {describe,it,expect} from 'vitest';
const DAY=86400000;
function eligible(lastUsed:number|null,now:number){if(lastUsed===null)return false;const age=now-lastUsed;return age>=0&&age<=12*DAY;}
describe('strict 12-day import eligibility',()=>{const now=Date.now();it('allows reliable use within 12 days',()=>expect(eligible(now-2*DAY,now)).toBe(true));it('rejects older use',()=>expect(eligible(now-13*DAY,now)).toBe(false));it('rejects unknown dates',()=>expect(eligible(null,now)).toBe(false));it('rejects future timestamps',()=>expect(eligible(now+DAY,now)).toBe(false));});
