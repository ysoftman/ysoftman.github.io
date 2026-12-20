# <https://ysoftman.github.io>

## Prerequisites

- (최초 한 번만 설정) - GitHub Pages 소스는 GitHub Actions 로 설정

<https://github.com/ysoftman/ysoftman.github.io/settings/pages>
-> GitHub Pages -> Build and deployment -> Source -> GitHub Actions 선택

- mise(nvm 대체) 로 Node.js 설치/구성

```bash
# install latest Node.js
brew install mise
mise use node@latest
```

## Local 테스트

```bash
# 필요시 패키지 다시 설치
rm -rf node_modules bun.lock
bun install

# 필요시 최신 패키지(dependencies)로 업데이트
bun update --latest

# 필요시(vim 에서 파일 저장 시 자동 포맷팅되도록 해뒀음)
bunx biome check --write .

# Find unused dependencies, exports and files in your JavaScript and TypeScript projects
bun i -g knip
knip

# dev 실행(HMR, http://127.0.0.1:8080)
bun run dev

# 빌드(/dist 번들링) 후 확인
bun run build
bun run preview
```

## CHANGELOG / 릴리스

릴리스 노트는 [git-cliff](https://git-cliff.org)로 커밋 이력에서 생성한다(설정: `cliff.toml`). 버전 태그(`0.3.0` 처럼 `v` 없는 semver)를 올리면 release workflow(`.github/workflows/release.yaml`)가 그 태그의 변경 내용으로 GitHub 릴리스를 만든다. 릴리스가 이미 있으면 노트만 갱신한다.
빌드할 때도 git-cliff 로 `dist/changelog.json` 을 만들어 pageinfo 의 changelog 에 최근 것(unreleased 가 있으면 unreleased, 없으면 최신 태그)만 보여준다.
예: 0.3.0 릴리스 (macOS, `pbcopy`/`pbpaste` 사용)

```bash
# 다음 버전 확인(conventional commits 기준)
git cliff --bumped-version
# 버전 태그를 만들고 main 과 함께 원격에 올리면 release workflow 가 GitHub 릴리스를 만든다
git tag 0.3.0
git push origin main 0.3.0
# 가장 최근 태그 버전의 변경 내용만, changelog header 없이 클립보드에 복사
git cliff --strip all --latest | pbcopy
# 노트를 고쳐야 하면 클립보드 내용(필요하면 고친 뒤)으로 GitHub 릴리스 노트를 바꾼다
gh release edit 0.3.0 --notes "$(pbpaste)"
```

## 빌드 배포

- main 브랜치로 푸시하면 GitHub Actions 로 자동 빌드 및 배포
