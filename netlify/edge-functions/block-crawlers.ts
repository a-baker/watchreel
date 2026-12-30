// Turns away AI and SEO crawlers before they run the server function, which has a monthly limit.
// Netlify only runs this for the user agents below, so visitors never wait for it.
// They can still read robots.txt, which asks them not to come back.
export default () => new Response('Crawling is not allowed. See /robots.txt\n', {
    status: 403,
    headers: { 'content-type': 'text/plain' },
});

export const config = {
    path: '/*',
    excludedPath: '/robots.txt',
    header: {
        'user-agent': '(GPTBot|meta-externalagent|meta-webindexer|Claude-SearchBot|Amzn-SearchBot|ClaudeBot|CCBot|Bytespider|Amazonbot|PerplexityBot|cohere-ai|Diffbot|ImagesiftBot|Timpibot|omgili|AhrefsBot|SemrushBot|DataForSeoBot|MJ12bot|DotBot|BLEXBot|PetalBot|serpstatbot)',
    },
    // If this ever breaks, let the request through instead of showing an error
    onError: 'bypass',
};
