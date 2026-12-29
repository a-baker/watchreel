// Temporary: shows which bots are causing so many function calls. Remove once they are blocked.
// Leaves out the query, which can hold search terms, and never logs IP addresses.
export default defineEventHandler((event) => {
    console.log(`${event.path.split('?')[0]} | ${getHeader(event, 'user-agent') || 'no user agent'}`);
});
