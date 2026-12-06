import React from "react";

export default function Background({
  mobileCss,
  desktopCss,
  desktopPatternImage
}: {
  mobileCss?: string;
  desktopCss?: string;
  desktopPatternImage?: string;
}) {
  desktopCss =
    desktopCss ||
    `
    background: url("${
      desktopPatternImage
        ? desktopPatternImage
        : "https://cdn.hackclub.com/019c256a-3f7f-7009-a90b-ba8a67d7e32f/group_5__3_.png"
    }"), linear-gradient(rgba(5,0,0,0.10), rgba(5,0,0,0.10));
    color: white;
    z-index: 5;
    background-position: bottom center;
    background-repeat: no-repeat;
    background-size: 100% auto, cover;
    position: absolute;
    top: 0px;
    width: 100vw;
    height: 100vh;
    left: 0px;
  `;
  return (
    <style
      dangerouslySetInnerHTML={{
        __html: `
          div.bg {
            ${desktopCss}
          }`
      }}
    />
  );
}
