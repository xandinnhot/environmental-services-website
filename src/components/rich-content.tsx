"use client";
export function RichContent({ html }: { html: string }) {
  return (
    <div
      className="copy"
      dangerouslySetInnerHTML={{ __html: html }}
      onClick={(event) => {
        if (!(event.target instanceof HTMLButtonElement)) return;
        const button = event.target,
          video = button.dataset.video;
        if (!video || !/^[\w-]{11}$/.test(video)) return;
        const iframe = document.createElement("iframe");
        iframe.src = "https://www.youtube-nocookie.com/embed/" + video;
        iframe.title = "Vídeo do YouTube";
        iframe.allowFullscreen = true;
        iframe.referrerPolicy = "strict-origin-when-cross-origin";
        iframe.tabIndex = 0;
        button.replaceWith(iframe);
        iframe.focus();
      }}
    />
  );
}
