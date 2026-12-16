/**
 * @file engine.test.mjs
 * @author zhaoxiaowei
 * @date 2026/12/16
 */
import {test} from "node:test";
import assert from "node:assert/strict";
import {createTheme,validateTheme,themeMetadata} from "../dist/index.js";
test("portable scopes, independent instances and preset parity",()=>{
  for(const preset of themeMetadata.themes){
    const config={name:"demo",extends:preset,light:{canvas:"var(--paper)"},dark:{canvas:"#121212"},density:"compact",motion:"reduced",variables:{"radius-md":"6px"}};
    const result=createTheme(config);
    assert.equal(result.dark.canvas,"#121212");
    assert.equal(result.light.canvas,"var(--paper)");
    assert.equal(result.light["radius-md"],"6px");
    assert.equal(result.dark["motion-normal"],"1ms");
    assert.match(result.css,/data-axiom-color-scheme="dark"/);
    assert.doesNotMatch(result.css,/:root|\] \[/);
    assert.notEqual(createTheme({name:"demo",extends:preset}).light.canvas,result.light.canvas);
  }
});
test("reject malformed selectors, bad references, cycles and injected declarations",()=>{
  for(const patch of [{name:"x] body"},{light:{canvas:"red; color: pink"}},{dark:{typo:"red"}},{extends:"missing"},{light:{text:"{color.unknown.2}"}},{dark:{canvas:"var(--ax-canvas)"}},{variables:{x:"url(a)"}},{motion:"fast"},{light:{canvas:"</style>"}}]){
    const config={name:"test",...patch};
    assert.equal(validateTheme(config).valid,false);
    assert.throws(()=>createTheme(config));
  }
});

test("default theme exposes chart semantics in both color schemes",()=>{
  const result=createTheme({name:"chart-audit",extends:"default"});
  for(const role of ["chart-axis","chart-grid","chart-label","chart-label-bg","chart-tooltip-bg","chart-tooltip-text"]){
    assert.ok(result.light[role]);
    assert.ok(result.dark[role]);
  }
});
