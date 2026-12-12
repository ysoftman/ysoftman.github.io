// pageinfo 빌드 정보 표시용 포맷 함수 (build.ts 에서도 사용)

export const shortHash = (hash) => hash.slice(0, 7);

// dev, unknown 처럼 커밋 해시가 아니면 null
export const commitUrl = (repository, hash) => {
  if (!/^[0-9a-f]{7,40}$/i.test(hash)) return null;
  const repo = repository.replace(/\/$/, "").replace(/\.git$/, "");
  return `${repo}/commit/${hash}`;
};

// 브라우저 시간대에 따라 바뀌지 않도록 Date 로 파싱하지 않고 문자열에서 잘라낸다
export const formatIsoDate = (iso) => {
  const m = iso.match(/^(\d{4}-\d{2}-\d{2})T(\d{2}:\d{2}:\d{2})/);
  return m ? `${m[1]} ${m[2]}` : iso;
};

export const formatLocalDateTime = (date) => {
  const pad = (n) => String(n).padStart(2, "0");
  const ymd = `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
  const hms = `${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`;
  return `${ymd} ${hms}`;
};
