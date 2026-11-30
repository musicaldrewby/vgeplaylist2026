export function GET(request: Request) {
  return Response.redirect(new URL("/room.html", request.url), 302);
}
