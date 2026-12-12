import packageJSON from "../package.json";
import { commitUrl, formatIsoDate, shortHash } from "./buildinfo.js";
import { codeToHtml } from "./highlighter.js";

// 값은 textContent 로만 넣는다(커밋 메시지 등이 HTML 로 해석되지 않도록)
const span = (className, text) => {
  const el = document.createElement("span");
  el.className = className;
  el.textContent = text;
  return el;
};

// 링크 색은 common.css 의 .pageinfo-info a
const link = (href, text, title = "") => {
  const el = document.createElement("a");
  el.href = href;
  el.target = "_blank";
  el.rel = "noopener noreferrer";
  el.title = title;
  el.textContent = text;
  return el;
};

// rows: [label, values, ddClass]
const renderRows = (dl, rows) => {
  dl.replaceChildren();
  for (const [label, values, ddClass = ""] of rows) {
    const dt = document.createElement("dt");
    dt.textContent = label;
    const dd = document.createElement("dd");
    if (ddClass) dd.className = ddClass;
    dd.append(...values);
    dl.append(dt, dd);
  }
};

// 패키지 이름 + 버전 목록 (줄바꿈 규칙은 common.css 의 .pageinfo-list)
const LIST = "pageinfo-list";
const depItems = (deps = {}) =>
  Object.entries(deps).map(([name, version]) => {
    const item = span("", `${name} `);
    item.append(span("pageinfo-ver", version));
    return item;
  });

export const renderBuildInfo = (dl, info, repository) => {
  const url = commitUrl(repository, info.hash);
  const hash = url
    ? link(url, shortHash(info.hash), info.hash)
    : span("", shortHash(info.hash));

  renderRows(dl, [
    ["version", [span("pageinfo-tag", info.tag)]],
    ["commit", [hash, " ", info.message]],
    ["committed", [span("pageinfo-date", formatIsoDate(info.date))]],
    [
      "built",
      [
        span("pageinfo-date", info.built),
        " · ",
        span("pageinfo-meta", info.runtime),
      ],
    ],
  ]);
};

export const renderPackageInfo = (dl, pkg) => {
  // https://github.com/owner/name -> owner/name
  const repo = pkg.repository.replace(/^https?:\/\/[^/]+\//, "");
  // 좁은 화면에서 '/' 뒤에서 줄바꿈되도록 <wbr> 를 넣는다
  const repoLink = link(pkg.repository, "");
  const parts = repo.split("/");
  parts.forEach((part, i) => {
    if (i > 0) repoLink.append(document.createElement("wbr"));
    repoLink.append(i < parts.length - 1 ? `${part}/` : part);
  });
  const scripts = Object.entries(pkg.scripts ?? {}).map(([name, cmd]) => {
    const el = span("pageinfo-meta", name);
    el.title = cmd;
    return el;
  });

  renderRows(dl, [
    [
      "name",
      [
        span("pageinfo-name", pkg.name),
        " ",
        span("pageinfo-ver", pkg.version),
        " · ",
        span("pageinfo-meta", pkg.license),
      ],
    ],
    ["repo", [repoLink]],
    ["scripts", scripts, LIST],
    ["deps", depItems(pkg.dependencies), LIST],
    ["devDeps", depItems(pkg.devDependencies), LIST],
  ]);
};

export const loadPageInfo = async () => {
  const build_info = document.getElementById("build_info");
  if (build_info) {
    renderBuildInfo(
      build_info,
      {
        tag: __LAST_VERSION_TAG__,
        hash: __LAST_COMMIT_HASH__,
        date: __LAST_COMMIT_DATE__,
        message: __LAST_COMMIT_MESSAGE__,
        built: __BUILD_DATE__,
        runtime: __RUNTIME__,
      },
      packageJSON.repository,
    );
  }

  const package_info = document.getElementById("package_info");
  if (package_info) {
    renderPackageInfo(package_info, packageJSON);
  }

  const package_json = document.getElementById("package_json");
  if (package_json) {
    const text = JSON.stringify(packageJSON, null, 2);
    package_json.innerHTML = await codeToHtml(text, "json");
  }
};
