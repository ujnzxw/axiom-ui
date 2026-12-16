/** @file index.d.ts @author zhaoxiaowei @date 2026/12/16 */
export declare const themeMetadata: { version:string; themes:string[]; colorFamilies:string[]; semantic:string[] };
export declare const tokenSchemaVersion: "1.0";
export declare const themeSchema: Record<string,unknown>;
/** 仅传入相对预设的差异，变量名不含 CSS 命名空间。 */
export interface ThemeConfig {
  name:string;
  extends?: "default" | "monochrome" | "sand" | "slate";
  light?:Record<string,string>;
  dark?:Record<string,string>;
  variables?:Record<string,string|number>;
  density?:"comfortable"|"compact"|"spacious";
  motion?:"normal"|"reduced";
}
/** 在生成前检查配置与引用，不访问浏览器。 */
export declare function validateTheme(config:unknown):{valid:boolean;errors:string[]};
/** 返回完整的属性清单和可单独加载的 CSS。非法配置抛出异常。 */
export declare function createTheme(config:ThemeConfig):{name:string;css:string;light:Record<string,string>;dark:Record<string,string>};
