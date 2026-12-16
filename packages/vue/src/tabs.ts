/**
 * @file tabs.ts
 * @author zhaoxiaowei
 * @date 2026/12/16
 * @responsibility 为 Vue 的受控标签组保持跨实例隔离和正确的 roving tabindex。
 */

import {defineComponent, h, useId, type PropType} from "vue";

/** id 用于事件识别，须在当前标签组中唯一。 */
export interface VueTabItem { id:string; label:string; content?:string; disabled?:boolean }

/** 仅激活可用标签，方向键循环导航，Home 和 End 定位首尾可用项。 */
export const AxiomTabs=defineComponent({
 name:"AxiomTabs",
 props:{items:{type:Array as PropType<VueTabItem[]>,required:true},modelValue:{type:String,required:true},label:{type:String,default:"标签页"},unstyled:Boolean,tablistClass:String,tabClass:String,panelClass:String},
 emits:["update:modelValue"],
 setup(props,{emit}){
  const base=useId();
  const buttons:Array<HTMLButtonElement|null>=[];
  function move(event:KeyboardEvent,index:number,enabled:number[]){
   const current=enabled.indexOf(index);
   if(current<0)return;
   const next:Record<string,number|undefined>={ArrowRight:enabled[(current+1)%enabled.length],ArrowLeft:enabled[(current+enabled.length-1)%enabled.length],Home:enabled[0],End:enabled.at(-1)};
   const to=next[event.key]; if(typeof to!=="number")return;
   event.preventDefault();
   emit("update:modelValue",props.items[to]!.id);
   buttons[to]?.focus();
  }
  return ()=>{
   const enabled=props.items.flatMap((item,index)=>item.disabled?[]:[index]);
   const active=enabled.find(index=>props.items[index]?.id===props.modelValue)??enabled[0];
   return h("div",[
    h("div",{role:"tablist","aria-label":props.label,class:props.unstyled?props.tablistClass:["ax-tabs",props.tablistClass]},props.items.map((item,index)=>h("button",{
     key:item.id,type:"button",class:props.unstyled?props.tabClass:["ax-tab",props.tabClass],role:"tab",id:base+"-tab-"+index,ref:(node)=>{buttons[index]=node as HTMLButtonElement|null},
     "aria-controls":base+"-panel-"+index, "aria-selected":index===active,"aria-disabled":item.disabled||undefined,
     disabled:item.disabled,tabindex:index===active?0:-1,onClick:()=>emit("update:modelValue",item.id),onKeydown:(event:KeyboardEvent)=>move(event,index,enabled)
    },item.label))),
    ...props.items.map((item,index)=>h("div",{key:item.id,class:props.unstyled?props.panelClass:undefined,hidden:index!==active,tabindex:0,role:"tabpanel",
     "aria-labelledby":base+"-tab-"+index,id:base+"-panel-"+index,style:props.unstyled?undefined:{paddingTop:index===active&&item.content!=null?"var(--ax-space-4)":undefined}},index===active?item.content:undefined))
   ]);
  };
 }
});
