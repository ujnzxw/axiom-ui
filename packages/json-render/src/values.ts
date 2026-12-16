/**
 * @file values.ts
 * @author zhaoxiaowei
 * @date 2026/12/16
 * @responsibility 限制结构化文档值、字段路径和表格单元格，隔离渲染框架与宿主状态。
 */

const forbidden = new Set(["__proto__", "prototype", "constructor"]);

/** JSON 对象不得携带原型上的业务字段。 */
export function record(value: unknown): value is Record<string,unknown>{
  return typeof value==="object" && value!==null && !Array.isArray(value) && [Object.prototype,null].includes(Object.getPrototypeOf(value));
}

/** 一次性遍历完整输入，在进入节点递归前拦截循环引用、非 JSON 值与过深容器。 */
export function boundedData(value:unknown): boolean {
  let remaining=16000;
  const visit=(item:unknown,depth:number):boolean=>{
    if(--remaining<0 || depth>32) return false;
    if(item===null || typeof item==="boolean") return true;
    if(typeof item==="number") return Number.isFinite(item);
    if(typeof item==="string") return item.length<=100000;
    if(Array.isArray(item))return item.length<=remaining && item.every(entry=>visit(entry,depth+1));
    if(!record(item))return false;
    for(const name of Object.keys(item)){
      if(forbidden.has(name)||!visit(item[name],depth+1))return false;
    }
    return true;
  };
  return visit(value,0);
}

/** 过滤状态路径中的空段和保留属性，读写使用同一规则。 */
export function safePath(path:unknown): path is string {
  return typeof path==="string" && /^[a-zA-Z][a-zA-Z0-9_.-]{0,79}$/.test(path) && path.split(".").every(part=>part.length>0&&!forbidden.has(part));
}

/** 兼容原有字符串路径及显式绑定描述。 */
export function pathOf(value:unknown):string|undefined{
  if(safePath(value))return value;
  if(record(value)&&Object.keys(value).length===1&&safePath(value.$bind))return value.$bind;
  return undefined;
}

/** 复制涉及的对象路径，拒绝覆盖非对象祖先，不修改传入状态。 */
export function updateField(state:Record<string,unknown>,path:string,value:string):Record<string,unknown>{
  if(!safePath(path)) throw new Error("Invalid state binding");
  const parts = path.split(".");
  const next = {...state};
  let cursor: Record<string,unknown>=next;
  for (const key of parts.slice(0,-1)) {
    const existing = Object.hasOwn(cursor,key)?cursor[key]:undefined;
    if(existing!==undefined&&!record(existing))throw new Error("State binding requires a record");
    const child={...existing};
    cursor[key]=child;
    cursor=child;
  }
  cursor[parts.at(-1)!]=value;
  return next;
}

/** 来源仅允许标准网页和当前站点的路径或锚点。 */
export function safeSource(value:unknown):boolean{
  if(typeof value!=="string" || /[\s\\]/.test(value))return false;
  if(value.startsWith("#") || (value.startsWith("/")&&!value.startsWith("//"))) return true;
  try{
    const url = new URL(value);
    return /^https?:\/\//i.test(value) && !url.username && !url.password;
  }catch{
    return false;
  }
}

/** 文档列不得重名，单元格不接受组件、对象或函数。 */
export function validCollection(key:string,value:unknown):boolean{
  if(!Array.isArray(value))return false;
  if(key==="options")return value.every(item=>typeof item==="string")&&new Set(value).size===value.length;
  if(key==="columns"){
    const keys=new Set<string>();
    return value.every(column=>{
      if(!record(column)||typeof column.key!=="string"||!column.key||forbidden.has(column.key)||keys.has(column.key))return false;
      keys.add(column.key);
      return column.header===undefined||typeof column.header==="string";
    });
  }
  return value.every(row=>record(row)&&Object.values(row).every(cell=>cell===null||typeof cell!=="object"));
}

/** 将标量转为纯文本，拒绝对象的隐式字符串转换。 */
export function scalar(value:unknown):string{
  return ["string","boolean","number"].includes(typeof value)?String(value):"";
}
