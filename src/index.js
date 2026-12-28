// techecs.eu lleva a www.techecs.eu, a la misma página. El resto lo sirven los archivos de site/.
export default {
  fetch(request, env) {
    const url = new URL(request.url);
    if (url.hostname === 'techecs.eu') {
      url.protocol = 'https:';
      url.hostname = 'www.techecs.eu';
      url.port = '';
      return Response.redirect(url.href, 301);
    }
    return env.ASSETS.fetch(request);
  },
};
