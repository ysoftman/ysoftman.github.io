import packageJSON from "../package.json";
import { commitUrl, formatIsoDate, shortHash } from "./buildinfo.js";
import { splitInlineCode } from "./changelog.js";
import { get } from "./http.js";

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

// 커밋 메시지의 `@theme` 같은 백틱 부분은 code 로, 나머지는 텍스트로 넣는다
const messageNodes = (message) =>
  splitInlineCode(message).map((part) => {
    if (!part.code) return part.text;
    const el = document.createElement("code");
    el.textContent = part.text;
    return el;
  });

const commitItem = (commit, repository) => {
  const li = document.createElement("li");
  const url = commitUrl(repository, commit.id);
  li.append(
    url
      ? link(url, shortHash(commit.id), commit.id)
      : span("", shortHash(commit.id)),
    " ",
  );
  if (commit.breaking) li.append(span("error", "[breaking]"), " ");
  if (commit.scope) li.append(span("pageinfo-meta", `(${commit.scope})`), " ");
  li.append(...messageNodes(commit.message));
  return li;
};

// releases: build.ts 가 만든 changelog.json (unreleased 또는 최신 릴리스 하나)
export const renderChangelog = (el, releases, repository) => {
  if (releases.length === 0) {
    el.replaceChildren(span("pageinfo-meta", "no changelog"));
    return;
  }
  el.replaceChildren(
    ...releases.map((release, i) => {
      const count = release.groups.reduce((n, g) => n + g.commits.length, 0);
      const summary = document.createElement("summary");
      summary.append(span("pageinfo-tag", release.version ?? "unreleased"));
      if (release.date) {
        summary.append(" ", span("pageinfo-date", release.date));
      }
      const unit = count === 1 ? "commit" : "commits";
      summary.append(" · ", span("pageinfo-meta", `${count} ${unit}`));

      const details = document.createElement("details");
      details.className = "changelog-release";
      details.open = i === 0;
      details.append(summary);
      for (const group of release.groups) {
        const h3 = document.createElement("h3");
        h3.textContent = group.name;
        const ul = document.createElement("ul");
        ul.append(...group.commits.map((c) => commitItem(c, repository)));
        details.append(h3, ul);
      }
      return details;
    }),
  );
};

// changelog 는 처음 펼칠 때 한 번만 불러온다
const setupChangelog = (details, el, repository) => {
  details.addEventListener("toggle", () => {
    if (!details.open || el.childElementCount > 0) return;
    get("/changelog.json")
      .then((res) => renderChangelog(el, res.data, repository))
      .catch((err) => {
        el.replaceChildren(span("error", `changelog: ${err.message}`));
      });
  });
};

export const loadPageInfo = () => {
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

  const changelog_details = document.getElementById("changelog_details");
  const changelog = document.getElementById("changelog");
  if (changelog_details && changelog) {
    setupChangelog(changelog_details, changelog, packageJSON.repository);
  }
};
