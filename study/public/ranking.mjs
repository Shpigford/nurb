import {models,levels,getName,getLevel} from './models.mjs'

export const minimum=20
export function rank(table,view){
  return Object.entries(table).map(([key,{wins,seen}])=>({
    name:view==='direct'?levels[key]:view==='models'?models[key]:getName(key),
    effort:view==='configs'?getLevel(key):'',
    wins,seen,rate:seen?wins/seen:0,early:seen<minimum
  })).sort((a,b)=>Number(a.early)-Number(b.early)||
    (a.early?0:b.rate-a.rate)||a.name.localeCompare(b.name)||a.effort.localeCompare(b.effort))
}
