const fs = require("node:fs");
const path = require("node:path");
const { spawn } = require("node:child_process");
const express = require("express");
const app = express();
const directory = path.resolve(__dirname,"../build");

async function smoke() {
  const wait = ms => new Promise(resolve => setTimeout(resolve,ms));
  const find = selector => document.querySelector(selector);
  const button = label => [...document.querySelectorAll("button")].find(b => b.innerText.trim() === label && b.offsetWidth && !b.disabled);
  const results = [];
  async function check(label, condition) {
    for (let i=0;i<120;i++) {
      if (condition()) { results.push(label); return; }
      await wait(100);
    }
    throw new Error("Timeout: " + label);
  }
  async function click(label) {
    await check(label,() => button(label));
    button(label).click();
    await wait(120);
  }
  function change(element,value) {
    Object.getOwnPropertyDescriptor(Object.getPrototypeOf(element),"value").set.call(element,value);
    element.dispatchEvent(new Event(element.tagName === "SELECT" ? "change":"input",{bubbles:true}));
  }
  const report = error => fetch("/report",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({results,error})});
  try {
    const items = [{id:1,status:"active"},{id:2,status:"pending"}];
    localStorage.setItem("json-comparator-json1",JSON.stringify({items,password:"example"}));
    localStorage.setItem("json-comparator-json2",JSON.stringify({items:[items[1],{id:1,status:"done"}],password:"example"}));
    await check("linked tree",() => find('[role="treeitem"]') && find(".monaco-editor"));
    function treeVisible() {
      const tree = find('.source [role="tree"]');
      const editor = find('.source .monaco-editor');
      if (!tree || !editor) return false;
      const rect = tree.getBoundingClientRect();
      return rect.width > 100 && editor.getBoundingClientRect().right <= rect.left + 1 &&
        tree.contains(document.elementFromPoint(rect.left + 30, rect.top + 20));
    }
    const branch = '[data-path="items"]';
    await check("linked branch collapsed",() => find(branch)?.getAttribute("aria-expanded") === "false");
    find('[aria-label="Expand all"]').click();
    await check("expand all linked branches",() => find('[data-path="items[0].status"]'));
    find('[aria-label="Collapse all"]').click();
    await check("collapse all linked branches",() => find(branch)?.getAttribute("aria-expanded") === "false");
    await click("Code");
    await check("full width code",() => !find(".source.split") && find(".source .monaco-editor").clientWidth > window.innerWidth * 0.8);
    await click("Split");
    await check("linked tree visible after switching views",treeVisible);
    const divider = find(".divider");
    divider.dispatchEvent(new KeyboardEvent("keydown",{key:"ArrowLeft",bubbles:true}));
    await wait(300);
    await check("linked tree visible after resize",treeVisible);
    await click("Format");
    await check("format applied",() => JSON.parse(localStorage.getItem("json-comparator-json1")).items && localStorage.getItem("json-comparator-json1").includes("\n"));
    await check("formatted tree visible",treeVisible);
    await click("More");
    await click("History");
    await check("history snapshot",() => find("dialog[open] .entry"));
    await click("Close");
    await click("More");
    await click("Utilities");
    await click("Run");
    await check("TypeScript",() => find('[aria-label="Output"]').value.includes("export type Root"));
    await click("Close");
    change(find('[aria-label="Right document"]'),"second");
    await check("two editors",() => document.querySelectorAll(".source .monaco-editor").length >= 2);
    change(find('[aria-label="Right view"]'),"Tree");
    const array = '[data-path="items"]';
    await check("nested array starts collapsed",() => find(array)?.getAttribute("aria-expanded") === "false");
    find(array).dispatchEvent(new KeyboardEvent("keydown",{key:"ArrowRight",bubbles:true}));
    const row = '[data-path="items[1]"]';
    await check("right row",() => find(row));
    find(row).dispatchEvent(new KeyboardEvent("keydown",{key:"ArrowRight",bubbles:true}));
    await check("independent tree",() => find('[role=tree]')?.innerText.includes("done"));
    await check("independent tree visible",treeVisible);
    const splitButton = (side,action) => find('[aria-label="' + side + ' tree controls"] [aria-label="' + action + '"]');
    const splitOpen = side => find('[aria-label="' + side + '"] ' + array)?.getAttribute("aria-expanded");
    change(find('[aria-label="Left view"]'),"Tree");
    await check("left starts collapsed",() => splitOpen("JSON source") === "false");
    splitButton("Right","Collapse all").click();
    await check("right collapsed",() => splitOpen("Structure") === "false");
    splitButton("Left","Expand all").click();
    await check("left only expanded",() => find('[aria-label="JSON source"] [data-path="items[0].status"]') && splitOpen("Structure") === "false");
    splitButton("Right","Expand all").click();
    splitButton("Left","Collapse all").click();
    await check("right only expanded",() => find('[aria-label="Structure"] [data-path="items[0].status"]') && splitOpen("JSON source") === "false");
    change(find('[aria-label="Right view"]'),"Table");
    await wait(150);
    change(find('[aria-label="Right view"]'),"Tree");
    await check("right reopens collapsed",() => splitOpen("Structure") === "false");
    await click("Query");
    change(find("main textarea"),"items[0].status");
    await check("query result",() => find("main pre")?.innerText.includes("active"));
    await click("Sanitize");
    await click("Redact secrets");
    await check("redacted preview",() => find("main pre")?.innerText.includes("REDACTED"));
    await click("Compare");
    await click("Match records by ID");
    await click("Compare values");
    await check("one structural change",() => document.body.innerText.includes("Structural changes (1)"));
    const downloads = {};
    const original = URL.createObjectURL;
    URL.createObjectURL = blob => {
      blob.text().then(text => { downloads[Array.isArray(JSON.parse(text)) ? "patch":"merge"] = JSON.parse(text); });
      return original.call(URL,blob);
    };
    document.addEventListener("click",e => { if (e.target.download) e.preventDefault(); },true);
    await click("Export");
    await click("Download JSON Patch");
    await check("patch address",() => downloads.patch?.[0]?.path === "/items/0/status");
    await click("Export");
    await click("Download merged JSON");
    await check("merged record",() => downloads.merge?.items[0].status === "done");
    await click("Tree");
    const control = (label, action) => find('[aria-label="' + label + ' controls"] [aria-label="' + action + '"]');
    const closed = label => find('[aria-label="' + label + '"] ' + branch)?.getAttribute("aria-expanded") === "false";
    await check("both comparison trees collapsed",() => closed("Left tree") && closed("Right tree"));
    control("Left tree","Expand all").click();
    await check("only left expanded",() => !closed("Left tree") && closed("Right tree"));
    control("Right tree","Expand all").click();
    await check("matched record tree selection",() => {
      const selected = [...document.querySelectorAll('[role="treeitem"][aria-selected="true"]')];
      return selected.map(el => el.dataset.path).join(",") === "items[0].status,items[1].status";
    });
    control("Right tree","Collapse all").click();
    await check("only right collapsed",() => !closed("Left tree") && closed("Right tree"));
    control("Left tree","Collapse all").click();
    await check("both sides reset",() => closed("Left tree") && closed("Right tree"));
    await click("Edit");
    await click("Tree");
    await check("editor tree collapsed",() => closed("Tree"));
    control("Tree","Expand all").click();
    await check("editor tree expanded",() => find('[data-path="items[0].status"]'));
    control("Tree","Collapse all").click();
    await check("editor tree reset",() => closed("Tree"));
    await click("Paths");
    const pathCell = name => [...document.querySelectorAll("tbody td:first-child")]
      .find(cell => cell.textContent === name);
    await check("indexed array paths", () => pathCell("items") && pathCell("items[1].status"));
    pathCell("items").click();
    await click("Table");
    await check("selected array in table", () => find("tbody")?.rows.length === 2 &&
      find("tbody").innerText.includes("pending"));
    await click("Split");
    await check("editor reopened",() => find(".source .monaco-editor"));
    find('[aria-label="New document"]').click();
    await check("second tab",() => find('[aria-label="Close Document 2.json"]'));
    find('[aria-label="Close Document 1.json"]').click();
    await wait(150);
    await click("More");
    await click("History");
    await check("closed document",() => find("dialog[open] .entry")?.innerText.includes("Reopen Document 1.json"));
    find("dialog[open] .entry").click();
    await check("restored JSON",() => find('[aria-current="page"]')?.innerText.includes("Document 1.json")
      && find("[role=tree]")?.innerText.includes("password"));
    await report();
  } catch (e) { await report(e.message + " " + document.body.innerText.slice(-450)); }
}

const html = fs.readFileSync(path.join(directory,"index.html"),"utf8")
  .replace("<head>","<head><script>("+smoke.toString()+")()</script>");
app.get("/",(_,res) => res.send(html));
app.use(express.static(directory));
const server = app.listen(0,"127.0.0.1",() => {
  const profile = fs.mkdtempSync(path.join(require("node:os").tmpdir(),"editor-smoke-"));
  const chrome = spawn(process.env.CHROME_BIN || "C:/Program Files/Google/Chrome/Application/chrome.exe",
    ["--headless=new","--disable-gpu","--no-first-run","--window-size=1440,900","--user-data-dir="+profile,
      "http://127.0.0.1:"+server.address().port+"/"],{windowsHide:true,stdio:"ignore"});
  const timeout = setTimeout(() => finish({error:"Browser timeout"}),50000);
  function finish(result) {
    clearTimeout(timeout);
    console.log(result);
    process.exitCode = result.error ? 1 : 0;
    chrome.kill();
    server.close();
    server.closeAllConnections();
  }
  app.post("/report",express.json(),(req,res) => {
    res.end();
    finish(req.body);
  });
});
