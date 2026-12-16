/**
 * @file tabs.tsx
 * @author zhaoxiaowei
 * @date 2026/12/16
 * @responsibility 管理同层导航的实例级 ID、选中项与键盘焦点。
 */

import {useId, useRef, type ReactNode} from "react";
import {cx} from "./utils.js";

/** 每个标签的 id 在当前集合内必须唯一，不用于拼接 DOM id。 */
export interface TabItem { id: string; label: ReactNode; content?: ReactNode; disabled?: boolean; }

/** 键盘自动激活可用项。当前项禁用或不存在时，回退到首个可用项。 */
export function Tabs({items,value,onChange,label="标签页",className,unstyled=false,listClassName,tabClassName,panelClassName}:{items:TabItem[];value:string;onChange:(id:string)=>void;label?:string;className?:string;unstyled?:boolean;listClassName?:string;tabClassName?:string;panelClassName?:string}) {
 const base=useId();
 const refs=useRef<Array<HTMLButtonElement|null>>([]);
 const enabled=items.flatMap((item,index)=>item.disabled?[]:[index]);
 const active=enabled.find(index=>items[index]?.id===value)??enabled[0];
 function move(event:React.KeyboardEvent,index:number) {
  const current=enabled.indexOf(index);
  if(current<0)return;
  const next: Record<string,number|undefined>={ArrowRight:enabled[(current+1)%enabled.length], ArrowLeft:enabled[(current+enabled.length-1)%enabled.length],Home:enabled[0],End:enabled.at(-1)};
  const to=next[event.key]; if(typeof to!=="number")return;
  event.preventDefault();
  onChange(items[to]!.id);
  refs.current[to]?.focus();
 }
 return <div className={className}>
  <div role="tablist" aria-label={label} className={unstyled ? listClassName : cx("ax-tabs", listClassName)}>{items.map((item,index)=>
   <button key={item.id} type="button" className={unstyled ? tabClassName : cx("ax-tab", tabClassName)} role="tab"
    ref={node=>{refs.current[index]=node}} id={base+"-tab-"+index} aria-controls={base+"-panel-"+index}
    aria-selected={index===active} aria-disabled={item.disabled || undefined} disabled={item.disabled}
    tabIndex={index===active?0:-1} onClick={()=>onChange(item.id)}
    onKeyDown={event=>move(event,index)}>{item.label}</button>)}</div>
  {items.map((item,index)=><div key={item.id} className={panelClassName} hidden={index!==active} tabIndex={0} role="tabpanel" aria-labelledby={base+"-tab-"+index}
   id={base+"-panel-"+index} style={{paddingTop:index===active&&item.content!=null?"var(--ax-space-4)":undefined}}>
   {index===active?item.content:null}</div>)}
 </div>;
}
