// pageinfo changelog 용 함수 (build.ts 에서도 사용)

// "<!-- 00 -->🚀 Features" -> "🚀 Features" (주석은 cliff.toml 에서 그룹 순서용)
export const groupName = (group) => group.replace(/<!--.*?-->/g, "").trim();

// unix 초 -> YYYY-MM-DD (UTC, git-cliff release note 날짜와 같은 기준)
export const unixDate = (timestamp) =>
  timestamp ? new Date(timestamp * 1000).toISOString().slice(0, 10) : null;

// git-cliff --context 결과에서 pageinfo 에 필요한 값만 남긴다
// 릴리스는 최신순, 그룹은 주석 번호 순, 커밋은 git-cliff 순서(cliff.toml sort_commits) 그대로
export const compactChangelog = (releases) =>
  releases
    .filter((release) => release.commits?.length > 0)
    .map((release) => {
      const groups = new Map();
      for (const commit of release.commits) {
        const key = commit.group ?? "";
        if (!groups.has(key)) groups.set(key, []);
        groups.get(key).push({
          id: commit.id,
          scope: commit.scope ?? null,
          breaking: Boolean(commit.breaking),
          message: commit.message.split("\n")[0].trim(),
        });
      }
      return {
        version: release.version ?? null,
        date: unixDate(release.timestamp),
        groups: [...groups]
          .sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0))
          .map(([group, commits]) => ({ name: groupName(group), commits })),
      };
    });

// "use `@theme` in css" -> 텍스트와 code 조각으로 나눈다(cliff.toml 이 @단어 를 백틱으로 감싼다)
// 백틱 짝이 맞지 않으면 전체를 텍스트로 둔다
export const splitInlineCode = (text) => {
  const parts = text.split("`");
  if (parts.length % 2 === 0) return [{ code: false, text }];
  return parts
    .map((part, i) => ({ code: i % 2 === 1, text: part }))
    .filter((part) => part.text);
};

// 최근 것 하나만: unreleased 커밋이 있으면 unreleased, 없으면 최신 태그 릴리스
export const latestChangelog = (releases) =>
  compactChangelog(releases).slice(0, 1);
