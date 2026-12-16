/** @file advanced-grid.test.mjs @author zhaoxiaowei @date 2026/12/16 */
import assert from "node:assert/strict";
import test from "node:test";
import { JSDOM } from "jsdom";

const dom = new JSDOM("<!doctype html><div id='root'></div>");
globalThis.window = dom.window;
globalThis.document = dom.window.document;
globalThis.HTMLElement = dom.window.HTMLElement;
globalThis.HTMLInputElement = dom.window.HTMLInputElement;
globalThis.HTMLSelectElement = dom.window.HTMLSelectElement;
globalThis.SVGElement = dom.window.SVGElement;
globalThis.Element = dom.window.Element;
globalThis.Node = dom.window.Node;
globalThis.Event = dom.window.Event;
globalThis.KeyboardEvent = dom.window.KeyboardEvent;
globalThis.MouseEvent = dom.window.MouseEvent;
globalThis.IS_REACT_ACT_ENVIRONMENT = true;
Object.defineProperty(globalThis, "navigator", { configurable: true, value: dom.window.navigator });

const React = await import("react");
const { createRoot } = await import("react-dom/client");
const { DataGrid } = await import("../dist/advanced-grid.js");

async function mount(element) {
  const host = document.createElement("div");
  document.body.append(host);
  const root = createRoot(host);
  await React.act(async () => { root.render(element); });
  return {
    host,
    async render(next) { await React.act(async () => { root.render(next); }); },
    async unmount() { await React.act(async () => { root.unmount(); }); host.remove(); },
  };
}

async function click(node, options = {}) {
  await React.act(async () => { node.dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true, ...options })); });
}

async function press(node, key, options = {}) {
  await React.act(async () => { node.dispatchEvent(new KeyboardEvent("keydown", { key, bubbles: true, cancelable: true, ...options })); });
}

async function input(node, value) {
  await React.act(async () => {
    Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set.call(node, value);
    node.dispatchEvent(new Event("input", { bubbles: true }));
  });
}

async function select(node, value) {
  await React.act(async () => {
    Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, "value").set.call(node, value);
    node.dispatchEvent(new Event("change", { bubbles: true }));
  });
}

function dataTransfer() {
  const store = new Map();
  return { effectAllowed: "", setData: (type, value) => store.set(type, value), getData: (type) => store.get(type) ?? "" };
}

async function drag(source, target) {
  await React.act(async () => {
    const transfer = dataTransfer();
    for (const [node, type] of [[source, "dragstart"], [target, "dragover"], [target, "drop"]]) {
      const event = new Event(type, { bubbles: true, cancelable: true });
      Object.defineProperty(event, "dataTransfer", { value: transfer });
      node.dispatchEvent(event);
    }
  });
}

const headerTexts = (host) => [...host.querySelectorAll('[role="columnheader"]')].map((node) => node.textContent ?? "").filter(Boolean);
const rowTexts = (host) => [...host.querySelectorAll(".ax-grid__row")].map((node) => node.textContent ?? "");
const sortButton = (host, label) => [...host.querySelectorAll(".ax-grid__sort")].find((node) => node.textContent?.includes(label));

const rows = [
  { id: 1, name: "Beta", score: 20, team: "blue" },
  { id: 2, name: "Alpha", score: 30, team: "red" },
  { id: 3, name: "Gamma", score: 10, team: "blue" },
];
const columns = [
  { key: "name", header: "名称", width: 120, minWidth: 100, maxWidth: 140, filterable: true },
  { key: "score", header: "分数", width: 80 },
  { key: "team", header: "团队", width: 100 },
];

test("React DataGrid sorts, multi-sorts, filters, hides, resizes and reorders columns", async (t) => {
  const changes = { sorts: [], filters: [], visible: [], widths: [], order: [] };
  const instance = await mount(React.createElement(DataGrid, {
    rows, columns, rowKey: (row) => String(row.id), multiSort: true,
    onSortChange: (value) => changes.sorts.push(value),
    onFiltersChange: (value) => changes.filters.push(value),
    onVisibleColumnsChange: (value) => changes.visible.push(value),
    onWidthsChange: (value) => changes.widths.push(value),
    onColumnOrderChange: (value) => changes.order.push(value),
  }));
  t.after(() => instance.unmount());
  const { host } = instance;

  const nameSort = sortButton(host, "名称");
  await click(nameSort);
  assert.deepEqual(rowTexts(host), ["Alpha30red", "Beta20blue", "Gamma10blue"]);
  assert.equal(host.querySelector('[role="columnheader"][aria-sort="ascending"]')?.textContent, "名称");
  await click(nameSort);
  assert.equal(rowTexts(host)[0], "Gamma10blue");
  await click(nameSort);
  assert.deepEqual(rowTexts(host), ["Beta20blue", "Alpha30red", "Gamma10blue"]);

  await click(sortButton(host, "团队"), { shiftKey: true });
  await click(sortButton(host, "分数"), { shiftKey: true });
  assert.deepEqual(changes.sorts.at(-1), [{ key: "team", direction: "asc" }, { key: "score", direction: "asc" }]);
  assert.deepEqual(rowTexts(host), ["Gamma10blue", "Beta20blue", "Alpha30red"]);

  const filter = host.querySelector(".ax-grid__filter");
  await input(filter, "ph");
  assert.deepEqual(changes.filters.at(-1), { name: "ph" });
  assert.deepEqual(rowTexts(host), ["Alpha30red"]);
  await input(filter, "");
  assert.equal(rowTexts(host).length, 3);

  const visibility = host.querySelectorAll('.ax-grid__columns input');
  await click(visibility[1]);
  assert.deepEqual(headerTexts(host), ["名称", "团队"]);
  assert.deepEqual(changes.visible.at(-1), ["name", "team"]);
  await click(visibility[1]);
  assert.deepEqual(headerTexts(host), ["名称", "分数", "团队"]);

  const resizeHandle = host.querySelector('.ax-grid__resize');
  assert.equal(resizeHandle.getAttribute("aria-valuenow"), "120");
  await press(resizeHandle, "ArrowRight");
  assert.deepEqual(changes.widths.at(-1), { name: 132 });
  await press(resizeHandle, "ArrowRight");
  assert.deepEqual(changes.widths.at(-1), { name: 140 });
  for (let index = 0; index < 5; index += 1) await press(resizeHandle, "ArrowLeft");
  assert.deepEqual(changes.widths.at(-1), { name: 100 });
  await React.act(async () => {
    resizeHandle.dispatchEvent(new MouseEvent("pointerdown", { bubbles: true, clientX: 200 }));
    window.dispatchEvent(new MouseEvent("pointermove", { bubbles: true, clientX: 230 }));
    window.dispatchEvent(new MouseEvent("pointerup", { bubbles: true }));
  });
  assert.deepEqual(changes.widths.at(-1), { name: 130 });

  await press(sortButton(host, "名称"), "ArrowRight", { altKey: true });
  assert.deepEqual(changes.order.at(-1), ["score", "name", "team"]);
  assert.deepEqual(headerTexts(host), ["分数", "名称", "团队"]);
  await press(sortButton(host, "名称"), "ArrowLeft", { altKey: true });
  assert.deepEqual(changes.order.at(-1), ["name", "score", "team"]);
  const headers = host.querySelectorAll(".ax-grid__header-cell");
  await drag(headers[0], headers[2]);
  assert.deepEqual(changes.order.at(-1), ["score", "team", "name"]);
});

test("React DataGrid keeps controlled sort, filter, visibility, selection and pagination in sync", async (t) => {
  function Harness() {
    const [sort, setSort] = React.useState([{ key: "name", direction: "asc" }]);
    const [filters, setFilters] = React.useState({});
    const [visible, setVisible] = React.useState(["name", "team"]);
    const [selected, setSelected] = React.useState([]);
    const [page, setPage] = React.useState(1);
    const [pageSize, setPageSize] = React.useState(2);
    return React.createElement(DataGrid, {
      rows: [
        { id: 1, name: "Echo", team: "A" }, { id: 2, name: "Delta", team: "B" },
        { id: 3, name: "Charlie", team: "A" }, { id: 4, name: "Bravo", team: "B" }, { id: 5, name: "Alpha", team: "A" },
      ],
      columns: [{ key: "name", header: "名称", filterable: true }, { key: "team", header: "团队" }],
      rowKey: (row) => String(row.id), sort, onSortChange: setSort, filters, onFiltersChange: setFilters,
      visibleColumns: visible, onVisibleColumnsChange: setVisible, selectionMode: "multiple", selectedKeys: selected,
      onSelectionChange: (keys) => setSelected(keys), pagination: { page, pageSize, pageSizeOptions: [2, 5], onPageChange: setPage, onPageSizeChange: setPageSize },
    });
  }
  const instance = await mount(React.createElement(Harness));
  t.after(() => instance.unmount());
  const { host } = instance;

  assert.equal(rowTexts(host)[0], "AlphaA");
  await click(sortButton(host, "名称"));
  assert.equal(rowTexts(host)[0], "EchoA");
  await input(host.querySelector(".ax-grid__filter"), "li");
  assert.deepEqual(rowTexts(host), ["CharlieA"]);
  await input(host.querySelector(".ax-grid__filter"), "");
  await click(host.querySelectorAll('.ax-grid__columns input')[1]);
  assert.deepEqual(headerTexts(host), ["名称"]);
  await click(host.querySelectorAll('.ax-grid__columns input')[1]);
  await click(host.querySelectorAll('.ax-grid__row input[type="checkbox"]')[0]);
  assert.match(host.querySelector(".ax-grid__selection-count")?.textContent ?? "", /1/);
  await click([...host.querySelectorAll(".ax-grid__pagination button")].find((node) => node.textContent === "下一页"));
  assert.match(host.querySelector(".ax-grid__numeric")?.textContent ?? "", /第 2 \/ 3 页/);
  await select(host.querySelector(".ax-grid__pagination select"), "5");
  assert.match(host.querySelector(".ax-grid__numeric")?.textContent ?? "", /第 1 \/ 1 页/);
});

test("React DataGrid supports row selection, filtered select-all, batch actions and keyboard navigation", async (t) => {
  const selections = [];
  const batchActions = (keys, selectedRows, clear) => React.createElement("button", { type: "button", className: "batch-action", onClick: clear }, `批量 ${keys.length}/${selectedRows.length}`);
  const instance = await mount(React.createElement(DataGrid, {
    rows, columns, rowKey: (row) => String(row.id), selectionMode: "multiple", defaultSelectedKeys: ["1"], batchActions,
    onSelectionChange: (keys, selectedRows) => selections.push({ keys, selectedRows }),
  }));
  t.after(() => instance.unmount());
  const { host } = instance;
  const rowCheckboxes = () => host.querySelectorAll('.ax-grid__row input[type="checkbox"]');

  assert.equal(host.querySelector(".ax-grid__bulk-select input").indeterminate, true);
  await click(rowCheckboxes()[0]);
  assert.deepEqual(selections.at(-1).keys, []);
  await click(rowCheckboxes()[1]);
  assert.deepEqual(selections.at(-1).keys, ["2"]);
  assert.equal(selections.at(-1).selectedRows[0].name, "Alpha");
  assert.equal(host.querySelectorAll(".ax-grid__row")[1].getAttribute("aria-selected"), "true");
  assert.equal(host.querySelector(".ax-grid__selection-count")?.textContent, "已选 1 项");
  assert.equal(host.querySelector(".ax-grid__bulk-select input").indeterminate, true);

  await click(host.querySelector(".ax-grid__bulk-select input"));
  assert.deepEqual([...selections.at(-1).keys].sort(), ["1", "2", "3"]);
  assert.equal(host.querySelector(".ax-grid__bulk-select input").checked, true);
  await click(host.querySelector(".ax-grid__bulk-select input"));
  assert.deepEqual(selections.at(-1).keys, []);

  await input(host.querySelector(".ax-grid__filter"), "Al");
  await click(host.querySelector(".ax-grid__bulk-select input"));
  assert.deepEqual(selections.at(-1).keys, ["2"]);
  await click(host.querySelector(".batch-action"));
  assert.deepEqual(selections.at(-1).keys, []);

  await input(host.querySelector(".ax-grid__filter"), "");
  const firstRow = host.querySelectorAll(".ax-grid__row")[0];
  firstRow.focus();
  await press(firstRow, "ArrowDown");
  assert.equal(document.activeElement, host.querySelectorAll(".ax-grid__row")[1]);
  await press(document.activeElement, " ");
  assert.deepEqual(selections.at(-1).keys, ["2"]);
});

test("React DataGrid keeps source indexes stable across sort, expansion and pinned cells", async (t) => {
  const gridRows = [{ id: "b", name: "Beta", amount: 20 }, { id: "a", name: "Alpha", amount: 10 }];
  const gridColumns = [
    { key: "name", header: "名称", width: 120 },
    { key: "amount", header: "金额", width: 100, pinned: "left", cell: (row, index) => `${row.amount}#${index}` },
  ];
  const expanded = []; const clicked = [];
  const instance = await mount(React.createElement(DataGrid, {
    rows: gridRows, columns: gridColumns, caption: "测试表格", rowKey: (row, index) => `${row.id}-${index}`,
    selectionMode: "multiple", renderExpanded: (row, index) => `详情 ${row.name}#${index}`,
    onExpandedRowKeysChange: (keys) => expanded.push(keys), onRowClick: (row, index) => clicked.push([row.id, index]),
  }));
  t.after(() => instance.unmount());
  const { host } = instance;

  await click(sortButton(host, "名称"));
  assert.deepEqual(rowTexts(host), ["10#1Alpha", "20#0Beta"]);
  assert.equal(host.querySelector('[role="grid"]').getAttribute("aria-colcount"), "4");
  assert.equal(host.querySelector('[role="grid"]').getAttribute("aria-rowcount"), "4");
  const alphaCell = [...host.querySelectorAll(".ax-grid__row .ax-grid__cell")].find((node) => node.textContent === "10#1");
  assert.equal(alphaCell.style.position, "sticky");
  assert.equal(alphaCell.style.left, "80px");

  await click(host.querySelector('input[aria-label="选择 a-1"]'));
  assert.equal(host.querySelector('[role="row"][aria-selected="true"]')?.textContent, "10#1Alpha");
  await click(host.querySelector('button[aria-label="展开详情"]'));
  assert.equal(clicked.length, 0);
  assert.deepEqual(expanded.at(-1), ["a-1"]);
  assert.match(host.querySelector(".ax-grid__details")?.textContent ?? "", /详情 Alpha#1/);
  assert.equal(host.querySelector('[role="grid"]').getAttribute("aria-rowcount"), "5");
  assert.equal(host.querySelector(".ax-grid__details")?.getAttribute("aria-rowindex"), "4");
  assert.equal(host.querySelectorAll(".ax-grid__row")[1].getAttribute("aria-rowindex"), "5");
  await click(host.querySelectorAll(".ax-grid__row")[1]);
  assert.deepEqual(clicked.at(-1), ["b", 0]);
  const rowsInOrder = host.querySelectorAll(".ax-grid__row");
  rowsInOrder[0].focus();
  await press(rowsInOrder[0], "ArrowDown");
  assert.equal(document.activeElement, rowsInOrder[1]);
});

test("React DataGrid groups the current page and toggles group expansion", async (t) => {
  const groupedRows = [
    { id: 1, name: "一", team: "A" }, { id: 2, name: "二", team: "A" }, { id: 3, name: "三", team: "B" },
    { id: 4, name: "四", team: "B" }, { id: 5, name: "五", team: "C" },
  ];
  const groupChanges = [];
  const instance = await mount(React.createElement(DataGrid, {
    rows: groupedRows, columns: [{ key: "name", header: "名称" }, { key: "team", header: "团队" }],
    rowKey: (row) => String(row.id), groupBy: "team", onExpandedGroupsChange: (keys) => groupChanges.push(keys),
    pagination: { defaultPageSize: 2, pageSizeOptions: [2, 5] },
  }));
  t.after(() => instance.unmount());
  const { host } = instance;

  assert.equal(host.querySelectorAll(".ax-grid__group").length, 1);
  assert.match(host.querySelector(".ax-grid__group")?.textContent ?? "", /A2 项/);
  assert.equal(host.querySelector('[role="grid"]').getAttribute("aria-rowcount"), "7");
  assert.equal(host.querySelector(".ax-grid__group")?.getAttribute("aria-rowindex"), "2");
  assert.equal(host.querySelectorAll(".ax-grid__row").length, 0);
  await click(host.querySelector(".ax-grid__group-toggle"));
  assert.deepEqual(groupChanges.at(-1), ["A"]);
  assert.equal(host.querySelectorAll(".ax-grid__row").length, 2);
  assert.equal(host.querySelectorAll(".ax-grid__row")[0].getAttribute("aria-rowindex"), "3");

  await click([...host.querySelectorAll(".ax-grid__pagination button")].find((node) => node.textContent === "下一页"));
  assert.match(host.querySelector(".ax-grid__group")?.textContent ?? "", /B2 项/);
  assert.equal(host.querySelectorAll(".ax-grid__row").length, 0);
  assert.equal(host.querySelector('[role="grid"]').getAttribute("aria-rowcount"), "7");
  await select(host.querySelector(".ax-grid__pagination select"), "5");
  assert.match(host.querySelector(".ax-grid__numeric")?.textContent ?? "", /第 1 \/ 1 页/);
});

test("React DataGrid virtualizes rows and moves its rendered window on scroll", async (t) => {
  const virtualRows = Array.from({ length: 1000 }, (_, index) => ({ id: `R${index}`, name: `资料 ${index}` }));
  const instance = await mount(React.createElement(DataGrid, {
    rows: virtualRows, columns: [{ key: "id", header: "编号", width: 80 }, { key: "name", header: "名称" }],
    rowKey: (row) => row.id, virtualized: true, height: 100, rowHeight: 20, overscan: 1,
  }));
  t.after(() => instance.unmount());
  const { host } = instance;

  assert.equal(host.querySelector('[role="grid"]').getAttribute("aria-rowcount"), "1001");
  assert.equal(host.querySelectorAll("[data-row]").length, 7);
  const viewport = host.querySelector(".ax-grid__viewport");
  await React.act(async () => { viewport.scrollTop = 2000; viewport.dispatchEvent(new Event("scroll", { bubbles: true })); });
  const rendered = [...host.querySelectorAll("[data-row]")];
  assert.equal(rendered.length, 7);
  assert.equal(rendered[0].getAttribute("data-row"), "99");
  assert.equal(rendered.at(-1).getAttribute("data-row"), "105");
  assert.match(rendered[0].textContent ?? "", /R99/);
  rendered[0].focus();
  await press(rendered[0], "ArrowDown");
  assert.equal(document.activeElement, rendered[1]);
});

test("React DataGrid server pagination renders supplied rows and reports page and query intents", async (t) => {
  const pages = []; const sizes = []; const sorts = []; const filters = [];
  const pageRows = [{ id: "3", name: "Charlie" }, { id: "4", name: "Delta" }];
  const instance = await mount(React.createElement(DataGrid, {
    rows: pageRows, columns: [{ key: "name", header: "名称", filterable: true }], rowKey: (row) => row.id,
    pagination: { page: 2, pageSize: 2, total: 6, server: true, pageSizeOptions: [2, 4], onPageChange: (value) => pages.push(value), onPageSizeChange: (value) => sizes.push(value) },
    onSortChange: (value) => sorts.push(value), onFiltersChange: (value) => filters.push(value),
  }));
  t.after(() => instance.unmount());
  const { host } = instance;

  assert.deepEqual(rowTexts(host), ["Charlie", "Delta"]);
  assert.match(host.querySelector(".ax-grid__numeric")?.textContent ?? "", /共 6 条 · 第 2 \/ 3 页 · 服务端/);
  const paginationButtons = [...host.querySelectorAll(".ax-grid__pagination button")];
  await click(paginationButtons.find((node) => node.textContent === "下一页"));
  await click(paginationButtons.find((node) => node.textContent === "上一页"));
  assert.deepEqual(pages, [3, 1]);
  await select(host.querySelector(".ax-grid__pagination select"), "4");
  assert.deepEqual(sizes, [4]);
  await click(sortButton(host, "名称"));
  assert.deepEqual(sorts.at(-1), [{ key: "name", direction: "asc" }]);
  await input(host.querySelector(".ax-grid__filter"), "char");
  assert.deepEqual(filters.at(-1), { name: "char" });
  assert.deepEqual(rowTexts(host), ["Charlie", "Delta"]);
});

test("React DataGrid renders loading, error with retry and custom empty states", async (t) => {
  let retries = 0;
  const props = { rows, columns, rowKey: (row) => String(row.id) };
  const instance = await mount(React.createElement(DataGrid, { ...props, loading: true }));
  t.after(() => instance.unmount());
  const { host } = instance;
  assert.equal(host.querySelector('[role="grid"]').getAttribute("aria-busy"), "true");
  assert.equal(host.querySelector('[role="status"]')?.textContent, "正在加载数据…");

  await instance.render(React.createElement(DataGrid, { ...props, error: "加载失败", onRetry: () => { retries += 1; } }));
  assert.equal(host.querySelector('[role="alert"]')?.textContent, "加载失败重试");
  await click(host.querySelector('[role="alert"] button'));
  assert.equal(retries, 1);

  await instance.render(React.createElement(DataGrid, { ...props, rows: [], empty: "没有匹配结果" }));
  assert.equal(host.querySelector('[role="status"]')?.textContent, "没有匹配结果");
});
