// Some views request the same file many times. Download it once per render.
// Only the iframe's copy changes. Object URLs are released with the frame.
export async function loadSources(spec: unknown) {
  const sources = new Map<string, Promise<string>>();
  const tasks: Promise<void>[] = [];

  async function download(url: string) {
    try {
      const result = await fetch(url, { credentials: 'omit' });
      if (!result.ok) throw new Error(String(result.status));
      return URL.createObjectURL(await result.blob());
    } catch {
      throw new Error(
        'Could not load ' +
          url.split('/').pop() +
          '. Check the data URL or your connection and press Run.'
      );
    }
  }

  function visit(value: unknown) {
    if (!value || typeof value !== 'object') return;
    const source = value as Record<string, unknown>;
    const { type, url } = source;
    if (
      (type === 'csv-time' || type === 'json-time') &&
      typeof url === 'string' &&
      (url.startsWith('https://') || url.startsWith(location.origin + '/'))
    ) {
      const resource = sources.get(url) ?? download(url);
      sources.set(url, resource);
      tasks.push(
        resource.then((local) => {
          source.url = local;
        })
      );
      return;
    }
    Object.values(source).forEach(visit);
  }
  visit(spec);
  await Promise.all(tasks);
}
