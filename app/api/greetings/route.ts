// Retire the endpoint as well as the UI, including requests from older open tabs.
function removed() {
  return Response.json({ error: 'Text greetings have been removed. Refresh to enjoy the holiday TV.' }, {
    status: 410,
    headers: { 'Cache-Control': 'no-store' }
  });
}
export const GET = removed;
export const POST = removed;
