import React from "react";
import { AbsoluteFill, Img } from "remotion";

type Props = {
  imageSrc: string;
};

/**
 * T-13 横屏 v3 尾帧图：音频播完后整屏静态停留 1.0s。
 * 不加暗蒙层、不加淡出，保持主公上传尾帧图原貌（含「感谢关注 点赞收藏」）。
 */
export const EndingImage: React.FC<Props> = ({ imageSrc }) => {
  return (
    <AbsoluteFill style={{ backgroundColor: "#060b16", overflow: "hidden" }}>
      <Img src={imageSrc} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
    </AbsoluteFill>
  );
};