export default async () => {

  return new Response(
    JSON.stringify({
      success: true
    }),
    {
      status: 200,

      headers: {

        "Content-Type":
          "application/json",

        "Set-Cookie":
          "session=; HttpOnly; Secure; SameSite=Strict; Path=/; Max-Age=0"

      }
    }
  );

};