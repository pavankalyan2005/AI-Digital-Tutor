export const extractVideoId = (url: string) => {
  if (!url) return null;

  const regex =
    /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([^&\n?#]+)/;

  const match = url.match(regex);

  return match ? match[1] : null;
};
