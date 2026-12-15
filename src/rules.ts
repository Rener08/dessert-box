import type {TrayItem} from './types'

export function insertIntoTray(tray:TrayItem[],item:TrayItem,limit:number){
 const next=[...tray]
 let insertIndex=next.findIndex(t=>t.k===item.k)
 if(insertIndex<0)insertIndex=next.length
 else while(next[insertIndex]?.k===item.k)insertIndex++
 next.splice(insertIndex,0,item)
 const matched=next.filter(t=>t.k===item.k).length===3
 if(matched)next.splice(insertIndex-2,3)
 return {tray:next,insertIndex,matched,overflow:!matched&&next.length>=limit}
}

export function removeFromTray(tray:TrayItem[],index:number){
 const next=[...tray]
 const [removed]=next.splice(index,1)
 return {tray:next,removed:removed??null}
}

export function completeTripleInTray(tray:TrayItem[],kind:number){
 let inTray=0
 const next:TrayItem[]=[]
 for(const item of tray){
  if(item.k===kind)inTray++
  else next.push(item)
 }
 return {tray:next,need:3-inTray}
}
