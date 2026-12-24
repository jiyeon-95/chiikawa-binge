import * as stylex from "@stylexjs/stylex";

import { colors, radii } from "../tokens.stylex";

const styles = stylex.create({
  guide: {
    paddingInline: 14,
    borderRadius: radii.md,
    backgroundColor: colors.soft,
    fontSize: 14,
  },
  summary: {
    paddingBlock: 12,
    cursor: "pointer",
  },
  content: {
    display: "grid",
    gap: 8,
    paddingBottom: 14,
    fontSize: 13,
    lineHeight: 1.55,
    color: colors.muted,
  },
  text: {
    margin: 0,
  },
  list: {
    display: "grid",
    gap: 6,
    margin: 0,
    paddingLeft: 18,
  },
  link: {
    color: colors.accent,
  },
});

export const AdGuide = () => {
  return (
    <details {...stylex.props(styles.guide)}>
      <summary {...stylex.props(styles.summary)}>영상에 광고가 나오나요?</summary>
      <div {...stylex.props(styles.content)}>
        <p {...stylex.props(styles.text)}>
          유튜브 프리미엄을 써도 이 브라우저의 유튜브 로그인이 플레이어에 전달되지 않으면 광고가 나와요.
        </p>
        <ol {...stylex.props(styles.list)}>
          <li>
            이 브라우저로{" "}
            <a href="https://www.youtube.com/" target="_blank" rel="noopener" {...stylex.props(styles.link)}>
              유튜브
            </a>
            에 로그인한 뒤 이 페이지를 새로고침해 주세요. 유튜브 앱의 로그인은 적용되지 않아요.
          </li>
          <li>
            그래도 나오면 브라우저가 로그인 정보를 막고 있을 수 있어요. 아이폰은 설정 앱의 Safari에서 「크로스 사이트
            추적 방지」를 끄거나, Chrome에서 「크로스 웹사이트 추적 허용」을 켜 보세요. 모든 사이트에 적용되니 효과가
            없으면 되돌려 주세요.
          </li>
          <li>재생 중 ⋯ 메뉴의 「유튜브에서 열기」로 볼 수도 있어요. 이때는 아웃트로를 자동으로 넘기지 않아요.</li>
        </ol>
      </div>
    </details>
  );
};
