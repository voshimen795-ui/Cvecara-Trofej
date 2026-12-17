export function normalizeGatewayUrl(rawUrl) {
  if (typeof rawUrl !== 'string') {
    throw new Error('Invalid payment gateway URL.');
  }

  let url = rawUrl.trim();
  const markdownLink = url.match(/^\[[^\]]*\]\(([\s\S]*)\)$/);
  if (markdownLink) {
    url = markdownLink[1];
  }

  url = url.replace(/[\s"'`<>]/g, '');
  if (!/^https:\/\//i.test(url)) {
    throw new Error('Invalid payment gateway URL.');
  }

  let parsedUrl;
  try {
    parsedUrl = new URL(url);
  } catch {
    throw new Error('Invalid payment gateway URL.');
  }

  if (
    parsedUrl.protocol !== 'https:' ||
    !parsedUrl.hostname ||
    parsedUrl.username ||
    parsedUrl.password
  ) {
    throw new Error('Invalid payment gateway URL.');
  }

  return parsedUrl.toString();
}
